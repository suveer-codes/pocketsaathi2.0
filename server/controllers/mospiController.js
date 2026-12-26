import { fetchMospiCPI } from '../services/mospiService.js';

export async function handleGetCPI(req, res, next) {
  try {
    const {
      endpoint = 'group',
      base_year: baseYear = '2012',
      year = '2024,2025',
      month = '',
      state_code: stateCode = '',
      sector = '',
    } = req.query;

    const data = await fetchMospiCPI({
      endpoint,
      baseYear,
      year,
      month,
      stateCode,
      sector,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
}
