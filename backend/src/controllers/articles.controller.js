const prisma = require('../utils/prisma');
const asyncWrapper = require('../utils/asyncWrapper');
const { ok, fail } = require('../utils/apiResponse');

exports.list = asyncWrapper(async (req, res) => {
  const { category } = req.query;
  const where = { published: true };
  if (category && category !== 'All') where.category = category;
  const articles = await prisma.article.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id:true, slug:true, title:true, summary:true, category:true,
      tag:true, readTime:true, imageUrl:true, color:true,
    },
  });
  ok(res, { articles });
});

exports.getOne = asyncWrapper(async (req, res) => {
  const article = await prisma.article.findUnique({ where: { slug: req.params.slug } });
  if (!article) return fail(res, 'Article not found', 404);
  ok(res, { article });
});
