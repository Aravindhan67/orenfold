import { listAllOrders, listAllUsers, listProducts } from '../services/repository.js';

export async function handleAdminSummary(_req, res, next) {
  try {
    const [products, orders, users] = await Promise.all([
      listProducts(),
      listAllOrders(),
      listAllUsers(),
    ]);

    const customers = users
      .filter((u) => u.role === 'customer')
      .map((user) => {
        const userOrders = orders.filter(
          (o) => o.userId === user._id || o.customerEmail === user.email
        );
        const totalSpent = userOrders
          .filter((o) => o.status !== 'Cancelled')
          .reduce((sum, o) => sum + Number(o.total || 0), 0);
        return {
          ...user,
          orderCount: userOrders.length,
          totalSpent,
        };
      });

    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const grossRevenue = activeOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingCount = orders.filter((o) => o.status === 'Placed' || o.status === 'Packing').length;
    const lowStockProducts = products.filter((p) => Number(p.stock) <= 20);

    const categoryMap = {};
    for (const p of products) {
      if (!categoryMap[p.category]) {
        categoryMap[p.category] = { category: p.category, skuCount: 0, totalStock: 0 };
      }
      categoryMap[p.category].skuCount += 1;
      categoryMap[p.category].totalStock += Number(p.stock || 0);
    }

    res.json({
      stats: {
        skuCount: products.length,
        orderCount: orders.length,
        pendingCount,
        customerCount: customers.length,
        grossRevenue,
        lowStockCount: lowStockProducts.length,
      },
      categories: Object.values(categoryMap).sort((a, b) => b.totalStock - a.totalStock),
      lowStockProducts,
      recentOrders: orders.slice(0, 5),
      customers,
    });
  } catch (err) {
    next(err);
  }
}
