const Order = require('../models/Order');
const Product = require('../models/Product');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res) => {
  // Run all aggregations in parallel for performance
  const [
    totalOrders,
    completedOrders,
    lowStockCount,
    totalProductCount,
    salesAggregation,
    recentOrders,
    salesByCategory,
    monthlySales,
  ] = await Promise.all([
    // Total orders count
    Order.countDocuments(),

    // Completed orders count
    Order.countDocuments({ status: 'Completed' }),

    // Products with stock <= 5
    Product.countDocuments({ stock: { $lte: 5 } }),

    // Total products
    Product.countDocuments(),

    // Total revenue from completed orders
    Order.aggregate([
      { $match: { status: 'Completed' } },
      { $group: { _id: null, totalSales: { $sum: '$total' } } },
    ]),

    // 5 most recent orders
    Order.find().sort({ createdAt: -1 }).limit(5),

    // Sales breakdown by product category
    Order.aggregate([
      { $match: { status: 'Completed' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.name',
          foreignField: 'name',
          as: 'productDocByName',
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productDocById',
        },
      },
      {
        $addFields: {
          resolvedCategory: {
            $ifNull: [
              '$items.category',
              {
                $ifNull: [
                  { $arrayElemAt: ['$productDocById.category', 0] },
                  {
                    $ifNull: [{ $arrayElemAt: ['$productDocByName.category', 0] }, 'Other'],
                  },
                ],
              },
            ],
          },
        },
      },
      {
        $group: {
          _id: '$resolvedCategory',
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          quantitySold: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
    ]),

    // Monthly sales for the last 6 months
    Order.aggregate([
      {
        $match: {
          status: 'Completed',
          createdAt: {
            $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  const totalSales = salesAggregation[0]?.totalSales || 0;

  // Format monthly sales data for chart consumption
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formattedMonthlySales = monthlySales.map((item) => ({
    month: monthNames[item._id.month - 1],
    revenue: item.revenue,
    orders: item.orders,
  }));

  const formattedSalesByCategory = salesByCategory.map((item) => ({
    category: item._id,
    revenue: item.revenue,
    quantitySold: item.quantitySold,
  }));

  // Low stock product list
  const lowStockProducts = await Product.find({ stock: { $lte: 5 } })
    .select('name stock category')
    .sort({ stock: 1 })
    .limit(10);

  res.status(200).json({
    success: true,
    data: {
      totalOrders,
      completedOrders,
      totalSales,
      lowStockCount,
      totalProductCount,
      recentOrders,
      lowStockProducts,
      monthlySales: formattedMonthlySales,
      salesByCategory: formattedSalesByCategory,
    },
  });
};

module.exports = { getDashboardStats };
