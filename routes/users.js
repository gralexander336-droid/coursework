var express = require('express');
var router = express.Router();
const session = require('../session');

/* GET users listing. */
router.get('/', async function(req, res, next) {
  var user = session.auth(req).user
  if (!user) {
    return res.redirect('/')
  }

  let users = await req.db.any(
    'SELECT u.id, u.login, u.fio, u.id_role, r.label AS role_label, u.is_blocked ' +
    'FROM users u ' +
    'LEFT JOIN roles r ON r.id = u.id_role ' +
    'ORDER BY u.id'
  )
  res.render('users/list', { title: 'Пользователи', users: users })
});

module.exports = router;
