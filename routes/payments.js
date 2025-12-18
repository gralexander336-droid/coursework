var express = require('express');
var router = express.Router();

const session = require('../session');

function requireManager(req, res) {
  var user = session.auth(req).user
  if (!user) {
    res.redirect('/')
    return null
  }
  if (user.id_role > 2) {
    res.sendStatus(403)
    return null
  }
  return user
}

router.get('/', async function (req, res, next) {
  var user = requireManager(req, res)
  if (!user) return

  const paymentTypes = await req.db.any('SELECT id, label FROM payment_types ORDER BY id')
  const orders = await req.db.any('SELECT id, label FROM orders ORDER BY id DESC')
  const payments = await req.db.any(
    'SELECT p.id, p.id_order, o.label AS order_label, p.id_payment_type, pt.label AS type_label, p.amount ' +
    'FROM payments p ' +
    'LEFT JOIN orders o ON o.id = p.id_order ' +
    'LEFT JOIN payment_types pt ON pt.id = p.id_payment_type ' +
    'ORDER BY p.id DESC'
  )

  res.render('payments/list', {
    title: 'Платежи',
    user: user,
    paymentTypes: paymentTypes,
    orders: orders,
    payments: payments,
  })
})

router.post('/add', async function (req, res, next) {
  var user = requireManager(req, res)
  if (!user) return

  const id_order = parseInt(req.body.id_order, 10)
  const id_payment_type = parseInt(req.body.id_payment_type, 10)
  const amount = req.body.amount !== undefined && req.body.amount !== '' ? Number(req.body.amount) : null

  if (!id_order || !id_payment_type || amount === null || Number.isNaN(amount)) {
    return res.redirect('/payments')
  }

  await req.db.none(
    'INSERT INTO payments(id_order, id_payment_type, amount) VALUES($1, $2, $3)',
    [id_order, id_payment_type, amount]
  )

  res.redirect('/payments')
})

module.exports = router;
