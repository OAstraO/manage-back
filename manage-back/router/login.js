// router/login.js
const express = require('express')
const Joi = require('joi')
const router = express.Router()

// 1. 导入路由处理函数（业务逻辑）
const loginHandler = require('../router_handle/login')

// 2. 导入express-joi中间件（把Joi规则转成Express中间件）
const expressJoi = require('@escook/express-joi')

// 3. 导入Joi校验规则
const { login_limit } = require('../limit/login.js')

// 4. 注册接口：先校验参数，再执行业务逻辑
router.post('/register', expressJoi(login_limit), loginHandler.register)

// 5. 登录接口：同理
router.post('/login', expressJoi(login_limit), loginHandler.login)

// 导出路由
module.exports = router