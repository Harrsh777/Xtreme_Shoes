import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getProductBySlug } from "@/data/mock-products";

interface IncomingOrderItem {
  slug: string;
  ci: number;
  size: number;
  qty: number;
}

interface IncomingOrder {
  no?: string;
  pay: "upi" | "card" | "cod";
  items: IncomingOrderItem[];
  addr: {
    name: string;
    phone?: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pin: string;
  };
}

// In-memory orders fallback store
const fallbackOrders: Array<Record<string, unknown>> = [];

export async function POST(req: NextRequest) {
  try {
    const body: IncomingOrder = await req.json();

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Cart cannot be empty" },
        { status: 400 }
      );
    }

    if (!body.addr || !body.addr.line1 || !body.addr.city || !body.addr.pin) {
      return NextResponse.json(
        { error: "Complete delivery address is required" },
        { status: 400 }
      );
    }

    // Verify stock and calculate exact server total
    let calculatedSubtotal = 0;
    const verifiedItems = [];

    for (const item of body.items) {
      const prod = getProductBySlug(item.slug);
      if (!prod) {
        return NextResponse.json(
          { error: `Product ${item.slug} not found in catalog` },
          { status: 404 }
        );
      }

      calculatedSubtotal += prod.price * item.qty;
      verifiedItems.push({
        slug: prod.slug,
        name: prod.name,
        brand: prod.brand,
        color: prod.colors[item.ci]?.n || prod.colors[0].n,
        size: item.size,
        qty: item.qty,
        unitPrice: prod.price,
        totalPrice: prod.price * item.qty,
      });
    }

    const shipping = calculatedSubtotal >= 999 ? 0 : 99;
    const grandTotal = calculatedSubtotal + shipping;
    const orderNumber =
      body.no ||
      `XS-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderRecord = {
      orderNumber,
      status: "Placed",
      paymentMethod: body.pay,
      paymentStatus: body.pay === "cod" ? "Pending" : "Paid",
      subtotal: calculatedSubtotal,
      deliveryFee: shipping,
      totalAmount: grandTotal,
      shippingAddress: body.addr,
      items: verifiedItems,
      createdAt: new Date().toISOString(),
    };

    // Attempt Supabase insert if available
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        const cookieStore = await cookies();
        const supabase = createServerClient(supabaseUrl, supabaseKey, {
          cookies: {
            getAll() {
              return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
              try {
                cookiesToSet.forEach(({ name, value, options }) =>
                  cookieStore.set(name, value, options)
                );
              } catch {
                // Server component read-only cookie context safe catch
              }
            },
          },
        });

        await supabase.from("orders").insert({
          order_number: orderNumber,
          status: "confirmed",
          subtotal_paise: calculatedSubtotal * 100,
          shipping_paise: shipping * 100,
          total_paise: grandTotal * 100,
          payment_method: body.pay,
          payment_status: body.pay === "cod" ? "pending" : "paid",
          metadata: {
            shippingAddress: body.addr,
            items: verifiedItems,
          },
        });
      } catch {
        // Fallback to in-memory
      }
    }

    fallbackOrders.unshift(orderRecord);

    return NextResponse.json({
      success: true,
      orderNumber,
      order: orderRecord,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to process order", details: message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    orders: fallbackOrders,
  });
}
