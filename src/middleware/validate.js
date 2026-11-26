// validate({ body: schema, query: schema }) -> parsed values in req.valid
export const validate = (schemas) => (req, res, next) => {
  try {
    req.valid = {};
    for (const k of ["body", "query"]) if (schemas[k]) req.valid[k] = schemas[k].parse(req[k]);
    next();
  } catch (e) { next(e); }
};
