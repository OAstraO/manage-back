// 导入数据库
const mysql = require('mysql')

// 创建与数据库的连接
const db = mysql.createPool({
	host: '127.0.0.1',
	user: 'root',       
	password: '123456',    
	database: 'manage',
})

// 对外暴露
module.exports = db