var express = require('express');
var router = express.Router();

const session = require('../../session');

router.post('/login', async function(req, res) {
    var cookie = await session.login(req, req.body.login, req.body.password)
    if (cookie) {
        res.cookie('app_user', cookie, { maxAge: 43200*1000, httpOnly: true, path: '/' });
        res.json({ msg: ''})
        return;
    }
    res.json({ msg: 'Неверный логин/пароль'})
});

router.post('/logout', function(req, res) {
    var sessionData = session.auth(req)
    var user = sessionData && sessionData.user
    if (user && user.login) {
        res.clearCookie('app_user', { path: '/' });
        session.logout(user.login)
    }
    res.json({ msg: '' })
});

module.exports = router;
