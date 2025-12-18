var express = require('express');
var router = express.Router();

const session = require('../session');

router.get('/', async function(req, res, next) {
  var user = session.auth(req).user
  if (!user) {
    return res.redirect('/')
  }

  let clients = await req.db.any('SELECT id, label FROM clients ORDER BY id')
  res.render('clients/list', { title: 'Клиенты', clients: clients })
});

module.exports = router;
