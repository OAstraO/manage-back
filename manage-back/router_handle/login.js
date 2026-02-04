// 导入bcrypt模块
const bcrypt = require('bcryptjs');
// 导入数据库
const db = require('../db/index.js');
// 导入jwt生成token
const jwt = require('jsonwebtoken')
// 导入jwt配置文件，加密与解密
const jwtconfig = require('../jwt_config/index.js')

// 实现注册功能
exports.register = (req, res) => {
	// 1. 接收前端POST请求的参数
	const reginfo = req.body;

	// 2. 校验参数是否为空
	if (!reginfo.account || !reginfo.password) {
		return res.send({
			status: 1,
			message: '账号或密码不能为空'
		});
	}

	// 3. 校验账号是否已存在（异步操作，所有后续逻辑必须写在这个回调里！）
	const sql = 'select * from users where account = ?';
	db.query(sql, [reginfo.account], (err, results) => {
		// 3.1 处理数据库查询异常
		if (err) {
			return res.send({
				status: 5,
				message: '查询账号失败，请重试：' + err.message
			});
		}

		// 3.2 账号已存在，返回错误
		if (results.length > 0) {
			return res.send({
				status: 1,
				message: '账号已经存在'
			});
		}

		// 4. 账号不存在，执行密码加密
		reginfo.password = bcrypt.hashSync(reginfo.password, 10);

		// 5. 插入数据库
		const sql1 = 'insert into users set ?'; // 统一表名为user
		// 注册身份、创建时间
		const identity = '用户';
		const create_time = new Date();

		db.query(sql1, {
			account: reginfo.account,
			password: reginfo.password,
			identity: identity, // 简写可直接写identity
			create_time: create_time,
		}, (err, result) => {
			// 5.1 处理插入异常
			if (err) {
				return res.send({
					status: 5,
					message: '注册失败，请重试：' + err.message
				});
			}

			// 5.2 校验插入是否成功（affectedRows是插入结果的属性）
			if (result.affectedRows !== 1) {
				return res.send({
					status: 1,
					message: '注册失败'
				});
			}

			// 5.3 插入成功，返回响应
			res.send({
				status: 0,
				message: '注册成功'
			});
		});
	});
};

// 实现登录功能
exports.login = (req, res) => {
	// 1. 接收前端POST请求的参数
	const loginfo = req.body
	// 2. 执行查询语句
	const sql = 'select * from users where account = ?'
	db.query(sql, [loginfo.account], (err, results) => {
		// 2.1 执行失败
		if (err) {
			return res.final(err)
		}
		if (results.length !== 1) {
			return rec.final('登录失败')
		}
		// 2.2 执行成功
		// 2.2.1解密
		// 比对时：bcrypt 会用相同的算法 + 盐值，把用户输入的明文密码重新加密，再和数据库里的哈希串对比；
		const compareResult = bcrypt.compareSync(loginfo.password, results[0].password)
		if (!compareResult) {
			return res.final('登录失败')
		}
		// 3.判断账号是否被冻结
		// results[0]：数据库查询返回的登录用户信息
		if (results[0].status == 1) {
			return res.final('账号被冻结')
		}
		// 4. 生成token并返回
		const user = {
			...results[0],
			password: '',
			imgUrl: '',
			create_time: '',
			update_time: ''
		}
		// 定义变量，存储生成的 JWT 令牌字符串
		const tokenStr = jwt.sign(user, jwtconfig.jwtSecretKey, {
			expiresIn: '7h'
		})
		res.send({
			results: results[0],
			status: 0,
			message: '登录成功',
			token: 'Bearer' + tokenStr
		})
	})
};