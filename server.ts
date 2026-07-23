import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { INITIAL_MENU_ITEMS, INITIAL_ORDERS, INITIAL_RESERVATIONS } from "./src/data/initialData.js";
import { MenuItem, Order, OrderStatus, TableReservation } from "./src/types.js";

// Initialize in-memory storage seeded with initial rich cafe data
let menuStore: MenuItem[] = [...INITIAL_MENU_ITEMS];
let orderStore: Order[] = [...INITIAL_ORDERS];
let reservationStore: TableReservation[] = [...INITIAL_RESERVATIONS];

// SSE Clients set for real-time order broadcasts
const sseClients = new Set<express.Response>();

function broadcastSSE(type: string, data: any) {
  const payload = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  sseClients.forEach((client) => {
    try {
      client.write(payload);
    } catch (err) {
      console.error("SSE broadcast error:", err);
    }
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // -------------------------------------------------------------
  // SSE REAL-TIME SYNC ENDPOINT
  // -------------------------------------------------------------
  app.get("/api/orders/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    sseClients.add(res);

    // Send initial ping and initial sync event
    res.write(`event: init\ndata: ${JSON.stringify({ ordersCount: orderStore.length })}\n\n`);

    req.on("close", () => {
      sseClients.delete(res);
    });
  });

  // -------------------------------------------------------------
  // MENU ROUTES
  // -------------------------------------------------------------
  app.get("/api/menu", (_req, res) => {
    res.json(menuStore);
  });

  app.post("/api/menu", (req, res) => {
    const newItem: MenuItem = {
      ...req.body,
      id: `m_${Date.now()}`,
      rating: 5.0,
      reviewsCount: 1,
      isAvailable: req.body.isAvailable ?? true
    };
    menuStore.unshift(newItem);
    broadcastSSE("menu_updated", { action: "add", item: newItem });
    res.status(201).json(newItem);
  });

  app.put("/api/menu/:id", (req, res) => {
    const { id } = req.params;
    const index = menuStore.findIndex((m) => m.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Menu item not found" });
    }
    menuStore[index] = { ...menuStore[index], ...req.body };
    broadcastSSE("menu_updated", { action: "update", item: menuStore[index] });
    res.json(menuStore[index]);
  });

  app.delete("/api/menu/:id", (req, res) => {
    const { id } = req.params;
    menuStore = menuStore.filter((m) => m.id !== id);
    broadcastSSE("menu_updated", { action: "delete", id });
    res.json({ success: true, id });
  });

  // -------------------------------------------------------------
  // ORDERS ROUTES
  // -------------------------------------------------------------
  app.get("/api/orders", (_req, res) => {
    res.json(orderStore);
  });

  app.get("/api/orders/:id", (req, res) => {
    const order = orderStore.find((o) => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json(order);
  });

  app.post("/api/orders", (req, res) => {
    const orderData = req.body;
    const now = new Date().toISOString();
    const orderId = `ROOST-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: orderId,
      customerName: orderData.customerName || "Valued Guest",
      customerEmail: orderData.customerEmail || "",
      customerPhone: orderData.customerPhone || "",
      items: orderData.items || [],
      subtotal: orderData.subtotal || 0,
      tax: orderData.tax || 0,
      tip: orderData.tip || 0,
      deliveryFee: orderData.deliveryFee || 0,
      total: orderData.total || 0,
      status: "placed",
      orderType: orderData.orderType || "pickup",
      deliveryAddress: orderData.deliveryAddress,
      tableNumber: orderData.tableNumber,
      paymentMethod: orderData.paymentMethod || "card",
      paymentStatus: "paid",
      createdAt: now,
      updatedAt: now,
      estimatedTimeMinutes: orderData.estimatedTimeMinutes || 20,
      timeline: [
        {
          status: "placed",
          timestamp: now,
          note: "Order received by Cafe Roost system",
        },
      ],
      specialNotes: orderData.specialNotes,
    };

    orderStore.unshift(newOrder);
    broadcastSSE("order_created", newOrder);
    res.status(201).json(newOrder);
  });

  app.patch("/api/orders/:id/status", (req, res) => {
    const { id } = req.params;
    const { status, note } = req.body as { status: OrderStatus; note?: string };

    const orderIndex = orderStore.findIndex((o) => o.id === id);
    if (orderIndex === -1) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = orderStore[orderIndex];
    const now = new Date().toISOString();

    let defaultNote = "";
    switch (status) {
      case "confirmed":
        defaultNote = "Kitchen team confirmed order";
        break;
      case "preparing":
        defaultNote = "Chef is preparing your fresh artisanal meal";
        break;
      case "ready":
        defaultNote = order.orderType === "delivery" ? "Packaged and ready for courier pickup" : "Ready for table service / counter pickup!";
        break;
      case "delivered":
        defaultNote = order.orderType === "delivery" ? "Order delivered. Bon Appétit!" : "Served to table / picked up by guest!";
        break;
      case "cancelled":
        defaultNote = "Order was cancelled by management";
        break;
      default:
        defaultNote = `Order status changed to ${status}`;
    }

    const newTimelineEntry = {
      status,
      timestamp: now,
      note: note || defaultNote,
    };

    const updatedOrder: Order = {
      ...order,
      status,
      updatedAt: now,
      timeline: [...order.timeline, newTimelineEntry],
    };

    orderStore[orderIndex] = updatedOrder;
    broadcastSSE("order_updated", updatedOrder);
    res.json(updatedOrder);
  });

  // -------------------------------------------------------------
  // TABLE RESERVATIONS
  // -------------------------------------------------------------
  app.get("/api/reservations", (_req, res) => {
    res.json(reservationStore);
  });

  app.post("/api/reservations", (req, res) => {
    const newRes: TableReservation = {
      id: `RES-${Math.floor(100 + Math.random() * 900)}`,
      customerName: req.body.customerName,
      email: req.body.email,
      phone: req.body.phone,
      partySize: req.body.partySize || 2,
      date: req.body.date,
      time: req.body.time,
      specialRequests: req.body.specialRequests || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    reservationStore.unshift(newRes);
    broadcastSSE("reservation_created", newRes);
    res.status(201).json(newRes);
  });

  app.patch("/api/reservations/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const resIdx = reservationStore.findIndex((r) => r.id === id);
    if (resIdx === -1) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    reservationStore[resIdx].status = status;
    broadcastSSE("reservation_updated", reservationStore[resIdx]);
    res.json(reservationStore[resIdx]);
  });

  // -------------------------------------------------------------
  // ANALYTICS OVERVIEW
  // -------------------------------------------------------------
  app.get("/api/analytics", (_req, res) => {
    const totalRevenue = orderStore.reduce((sum, o) => sum + (o.status !== "cancelled" ? o.total : 0), 0);
    const validOrders = orderStore.filter((o) => o.status !== "cancelled");
    const totalOrders = validOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const activeOrdersCount = orderStore.filter((o) => ["placed", "confirmed", "preparing", "ready"].includes(o.status)).length;

    // Item sales tally
    const dishMap: Record<string, { count: number; revenue: number }> = {};
    orderStore.forEach((o) => {
      if (o.status !== "cancelled") {
        o.items.forEach((item) => {
          const name = item.menuItem.name;
          if (!dishMap[name]) dishMap[name] = { count: 0, revenue: 0 };
          dishMap[name].count += item.quantity;
          dishMap[name].revenue += item.unitPrice * item.quantity;
        });
      }
    });

    const topDishes = Object.entries(dishMap)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Revenue by hour (mocked curve blended with actuals)
    const revenueByHour = [
      { hour: "8 AM", revenue: 240, orders: 12 },
      { hour: "10 AM", revenue: 580, orders: 28 },
      { hour: "12 PM", revenue: 1120, orders: 46 },
      { hour: "2 PM", revenue: 890, orders: 34 },
      { hour: "4 PM", revenue: 420, orders: 18 },
      { hour: "6 PM", revenue: 1350, orders: 52 },
      { hour: "8 PM", revenue: 980, orders: 38 },
      { hour: "10 PM", revenue: 310, orders: 14 },
    ];

    // Category Sales Distribution
    const catMap: Record<string, number> = {};
    orderStore.forEach((o) => {
      if (o.status !== "cancelled") {
        o.items.forEach((item) => {
          const cat = item.menuItem.category;
          catMap[cat] = (catMap[cat] || 0) + item.unitPrice * item.quantity;
        });
      }
    });
    const categorySales = Object.entries(catMap).map(([name, value]) => ({ name, value: Math.round(value) }));

    const ordersByStatus = [
      { status: "placed", count: orderStore.filter((o) => o.status === "placed").length },
      { status: "confirmed", count: orderStore.filter((o) => o.status === "confirmed").length },
      { status: "preparing", count: orderStore.filter((o) => o.status === "preparing").length },
      { status: "ready", count: orderStore.filter((o) => o.status === "ready").length },
      { status: "delivered", count: orderStore.filter((o) => o.status === "delivered").length },
    ];

    res.json({
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalOrders,
      averageOrderValue: Number(averageOrderValue.toFixed(2)),
      activeOrdersCount,
      topDishes,
      revenueByHour,
      ordersByStatus,
      categorySales,
    });
  });

  // -------------------------------------------------------------
  // AI CONCIERGE / SOMMELIER ENDPOINT
  // -------------------------------------------------------------
  app.post("/api/ai/recommend", async (req, res) => {
    const { prompt, dietaryPreferences } = req.body;

    try {
      if (process.env.GEMINI_API_KEY) {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const menuSummary = menuStore.map(m => `- ${m.name} ($${m.price}, ${m.category}): ${m.description} [${m.dietaryTags.join(', ')}]`).join('\n');

        const systemInstruction = `You are the AI Culinary Sommelier & Concierge for "Cafe Roost", an artisanal fine cafe and dining establishment in San Francisco.
Your job is to provide warm, appetizing, concise food, drink, and pairing recommendations based on our menu.
Menu Items Available:
${menuSummary}

Keep responses friendly, elegant, and max 3-4 sentences. Format key dish names in bold.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            { role: 'user', parts: [{ text: `${systemInstruction}\n\nGuest Query: ${prompt}\nGuest Dietary Preferences: ${dietaryPreferences || 'None'}` }] }
          ]
        });

        const reply = response.text || "I recommend our Velvet Vanilla Cold Brew paired with our Avocado & Truffle Burrata Toast!";
        return res.json({ reply });
      }
    } catch (err) {
      console.error("Gemini API call failed, falling back to smart concierge response:", err);
    }

    // Smart Fallback Recommendation
    const fallbackOptions = [
      "For a rich and satisfying meal, I highly recommend our **Roost Wagyu Truffle Burger** paired with a chilled **Velvet Vanilla Cold Brew** or a glass of red. If you prefer something lighter, our **Avocado & Truffle Burrata Toast** is a local favorite!",
      "If you are looking for an incredible artisanal drink, try our **Ceremonial Uji Matcha Latte** whisked with oat milk, or our signature **Smoked Caramel Latte**. Pair either with our **Molten Belgian Dark Chocolate Cake**!",
      "For a wholesome vegetarian option, the **Wild Mushroom & Aged Parmesan Risotto** with porcini broth is unmatched. Pair it with our **Crispy Spicy Cauliflower Bites** as a starter!"
    ];

    const randomReply = fallbackOptions[Math.floor(Math.random() * fallbackOptions.length)];
    return res.json({ reply: randomReply });
  });

  // -------------------------------------------------------------
  // VITE DEV / PRODUCTION SERVING
  // -------------------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Cafe Roost server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Cafe Roost server:", err);
});
