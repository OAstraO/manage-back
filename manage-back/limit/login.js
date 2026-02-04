/*npm install @escook/express-joi
npm install joi@17.4.0*/
// 通过 Joi+express-joi 实现：前端请求登录 / 注册接口时，先自动校验账号、密码是否符合规则

// 1. 导入joi
const joi = require('joi')

// 2. 编写 Joi 校验规则
// 验证账号，字符串，含大小写字母和数字，6-12位，必填
const account = joi.string().alphanum().min(6).max(12).required()
// 验证密码
// pattern()：自定义正则（这里要求包含特殊字符+字母/数字）；min/max：长度6-12；required()：必填
const password = joi.string()
	.pattern(/^(?![0-9]+$)[a-zA-Z0-9!@#$%^&*]{6,12}$/) // 非纯数字，包含字母/数字/特殊字符
	.min(6).max(12).required()
	
// 导出
exports.login_limit = {
	body:{
		account,
		password
	}
}