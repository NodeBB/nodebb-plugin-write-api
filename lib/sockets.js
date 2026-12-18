'use strict';
/* globals module */

var async = require('async');
var auth = require('./auth');
var user = require.main.require('./src/user');

var Sockets = module.exports;

Sockets.init = function() {
	var Plugins = require.main.require('./src/socket.io/plugins').writeApi = {};

	function adminCheck(uid, callback) {
		user.isAdministrator(uid, function (err, isAdmin) {
			if (err) {
				return callback(err);
			}
			if (!isAdmin) {
				callback(new Error('[[error:no-privileges]]'));
			}
			callback();
		});
	}

	Plugins.createToken = function(socket, uid, callback) {
		async.waterfall([
			function (next) {
				adminCheck(socket.uid, next);
			},
			function (next) {
				auth.generateToken(uid, next);
			}
		], callback);
	};

	Plugins.createMasterToken = function(socket, nothing, callback) {
		async.waterfall([
			function (next) {
				adminCheck(socket.uid, next);
			},
			function (next) {
				auth.generateMasterToken(next);
			}
		], callback);
	};

	Plugins.revokeToken = function(socket, data, callback) {
		async.waterfall([
			function (next) {
				adminCheck(socket.uid, next);
			},
			function (next) {
				auth.revokeToken(data.token, data.type, next);
			}
		], callback);
	};
};
