// 导入express框架
const express = require('express')
// 创建express实例
const app = express()
// 导入body-parser
var bodyParser = require('body-parser') 
// 导入cors
const cors = require('cors')

// 全局挂载跨域中间件
app.use(cors())

// 处理application/x-www-form-urlencoded格式的POST数据
app.use(bodyParser.urlencoded({
	extended: false
}))

// 处理application/json格式的POST数据
app.use(bodyParser.json())

// 自定义封装统一响应
app.use((req, res, next) => {
	res.final = (err, status = 1) => {
		res.send({
			status,
			message: err instanceof Error ? err.message : err,
		})
	}
	next()
})

// 引入中间件
const jwtconfig = require('./jwt_config/index.js')
const {
	expressjwt
} = require('express-jwt')
// 注册全局中间件
app.use(
	expressjwt({
		secret: jwtconfig.jwtSecretKey, // 签名密钥
		algorithms: ['HS256'] // 加密算法
	}).unless({
		// 所有以 /api/ 开头的接口，都不校验 token
		path: [/^\/api\//]
	})
)

// 引入路由模块（注意：如果./router/login文件不存在，也会报错，需确保文件存在）
const loginRouter = require('./router/login')
const Joi = require('joi')
app.use('/api', loginRouter)

//对不符合joi的情况进行报错
app.use((err, req, res, next) => {
  // 情况1：Joi参数校验失败
  if (err instanceof Joi.ValidationError) {
    return res.final(err.message) // 返回具体的校验错误提示
  }
  // 情况2：JWT校验失败（token过期/无效/篡改）
  if (err.name === 'UnauthorizedError') {
    return res.final('token无效或已过期，请重新登录', 401)
  }
  // 情况3：其他所有错误（比如SQL错误、未知错误）
  res.final(err)
})

// 绑定和监听端口
app.listen(3007, () => {
	console.log('http://127.0.0.1:3007')
})