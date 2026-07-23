const { getDeals, getDeal } = require('../data/deals.js');
const { sendJson } = require('../middleware/json.js');

function handleListDeals(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const category = url.searchParams.get('category');
  sendJson(res, 200, { deals: getDeals(category) });
}

function handleGetDeal(req, res) {
  const id = req.url.split('?')[0].split('/').pop();
  const deal = getDeal(id);
  if (!deal) {
    sendJson(res, 404, { error: 'Deal not found' });
    return;
  }
  sendJson(res, 200, { deal });
}

module.exports = { handleListDeals, handleGetDeal };
