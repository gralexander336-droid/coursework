var express = require('express');
var router = express.Router();

const session = require('../session');

function requireLogin(req, res) {
  var user = session.auth(req).user
  if (!user) {
    res.redirect('/')
    return null
  }
  return user
}

function canCreateOrders(user) {
  return user && user.id_role <= 3
}

function canMoveStatuses(user) {
  return user && user.id_role <= 2
}

router.get('/', async function (req, res, next) {
  var user = requireLogin(req, res)
  if (!user) return

  const clients = await req.db.any('SELECT id, label FROM clients ORDER BY id')
  const statuses = await req.db.any('SELECT id, label FROM order_statuses ORDER BY id')
  const orders = await req.db.any(
    'SELECT o.id, o.label, o.id_status, s.label AS status_label, o.id_client, c.label AS client_label, o.amount ' +
    'FROM orders o ' +
    'LEFT JOIN order_statuses s ON s.id = o.id_status ' +
    'LEFT JOIN clients c ON c.id = o.id_client ' +
    'ORDER BY o.id DESC'
  )

  res.render('orders/list', {
    title: 'Заказы',
    user: user,
    can_create_orders: canCreateOrders(user),
    can_move_statuses: canMoveStatuses(user),
    clients: clients,
    statuses: statuses,
    orders: orders,
  })
})

router.post('/create', async function (req, res, next) {
  var user = requireLogin(req, res)
  if (!user) return
  if (!canCreateOrders(user)) return res.sendStatus(403)

  const label = (req.body.label || '').trim()
  const id_client = parseInt(req.body.id_client, 10)
  const amount = req.body.amount !== undefined && req.body.amount !== '' ? Number(req.body.amount) : null

  if (!label || !id_client) {
    return res.redirect('/orders')
  }

  await req.db.none(
    'INSERT INTO orders(label, id_status, id_client, amount) VALUES($1, 10, $2, $3)',
    [label, id_client, amount]
  )

  res.redirect('/orders')
})

router.get('/:id', async function (req, res, next) {
  var user = requireLogin(req, res)
  if (!user) return

  const id = parseInt(req.params.id, 10)

  const order = await req.db.oneOrNone(
    'SELECT o.id, o.label, o.id_status, s.label AS status_label, o.id_client, c.label AS client_label, o.amount ' +
    'FROM orders o ' +
    'LEFT JOIN order_statuses s ON s.id = o.id_status ' +
    'LEFT JOIN clients c ON c.id = o.id_client ' +
    'WHERE o.id = $1',
    [id]
  )

  if (!order) return res.sendStatus(404)

  const items = await req.db.any(
    'SELECT id, label, amount FROM order_items WHERE id_order = $1 ORDER BY id',
    [id]
  )

  const statuses = await req.db.any('SELECT id, label FROM order_statuses ORDER BY id')

  res.render('orders/view', {
    title: 'Заказ',
    user: user,
    can_add_items: canCreateOrders(user),
    can_move_statuses: canMoveStatuses(user),
    order: order,
    items: items,
    statuses: statuses,
  })
})

router.post('/:id/items/add', async function (req, res, next) {
  var user = requireLogin(req, res)
  if (!user) return
  if (!canCreateOrders(user)) return res.sendStatus(403)

  const id_order = parseInt(req.params.id, 10)
  const label = (req.body.label || '').trim()
  const amount = req.body.amount !== undefined && req.body.amount !== '' ? Number(req.body.amount) : null

  if (!label) {
    return res.redirect('/orders/' + id_order)
  }

  await req.db.none(
    'INSERT INTO order_items(label, id_order, amount) VALUES($1, $2, $3)',
    [label, id_order, amount]
  )

  res.redirect('/orders/' + id_order)
})

router.post('/:id/status/next', async function (req, res, next) {
  var user = requireLogin(req, res)
  if (!user) return
  if (!canMoveStatuses(user)) return res.sendStatus(403)

  const id = parseInt(req.params.id, 10)
  const order = await req.db.oneOrNone('SELECT id, id_status FROM orders WHERE id = $1', [id])
  if (!order) return res.sendStatus(404)

  const current = Number(order.id_status)
  const nextStatus = current === 10 ? 20 : current === 20 ? 30 : 30

  await req.db.none('UPDATE orders SET id_status = $1 WHERE id = $2', [nextStatus, id])

  res.redirect('/orders/' + id)
})

module.exports = router;
