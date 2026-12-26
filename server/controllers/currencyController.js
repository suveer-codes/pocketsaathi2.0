import { getLatestRates, convertCurrency } from '../services/currencyService.js';

export async function handleLatest(req, res, next) {
  try {
    const base = req.query.base || 'INR';
    const data = await getLatestRates(base);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function handleConvert(req, res, next) {
  try {
    const { from = 'INR', to = 'USD', amount = 0 } = req.query;
    const data = await convertCurrency(from, to, amount);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
