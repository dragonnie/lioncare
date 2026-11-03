#!/usr/bin/env node
// LionCare 业务系统后端入口
// 零生产依赖:仅用 Node 22+ 内置模块(node:http / node:sqlite / node:crypto)
// 说明:node:sqlite 在 Node 22 上为实验特性,仅产生 ExperimentalWarning,可忽略
import { startServer } from './src/index.js';

startServer();
