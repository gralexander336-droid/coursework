var express = require('express');
var router = express.Router();
const session = require('../session');

/* GET home page. */
router.get('/', function(req, res, next) {

    var user = session.auth(req).user
    var can_view_users = user && user.id_role == 1 ? true : false
    var can_view_clients = true
    var can_view_orders = user ? true : false
    var can_view_payments = user && user.id_role <= 2 ? true : false

    res.render('index', {
        title:  "Главная страница",
        user:   user,
        can_view_users: can_view_users,
        can_view_clients: can_view_clients,
        can_view_orders: can_view_orders,
        can_view_payments: can_view_payments,
    })

});

module.exports = router;
