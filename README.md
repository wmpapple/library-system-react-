# Library Management System

基于 FastAPI + React 的图书馆管理系统，包含图书管理、借阅管理、座位预约，以及面向多数据库同步场景的日志、冲突处理和统计页面。

## 项目概览

这个项目的目标不只是实现一个普通的图书馆管理系统，还包括：

- 支持 `MySQL`、`PostgreSQL`、`SQL Server` 的异构数据同步实验
- 提供管理员冲突查看与处理流程
- 提供同步日志和统计报表页面
- 作为数据库系统课程项目进行展示和实验

## 当前技术栈

### 后端

- Python
- FastAPI
- SQLAlchemy
- Pydantic

### 前端

- React
- Vite
- React Router
- Axios
- Recharts

### 数据库 / 部署

- MySQL
- PostgreSQL
- SQL Server
- Docker / Docker Compose

## 目录结构

```text
.
├─ backend/
│  ├─ app/
│  │  ├─ main.py
│  │  ├─ crud.py
│  │  ├─ models.py
│  │  ├─ schemas.py
│  │  ├─ database.py
│  │  ├─ config.py
│  │  ├─ consistency.py
│  │  ├─ sync_manager.py
│  │  └─ routers/
│  ├─ requirements.txt
│  └─ Dockerfile
├─ frontend/
│  ├─ src/
│  │  ├─ App.jsx
│  │  ├─ main.jsx
│  │  ├─ styles.css
│  │  ├─ lib/
│  │  ├─ routes/
│  │  ├─ layouts/
│  │  ├─ components/
│  │  └─ pages/
│  ├─ package.json
│  ├─ vite.config.js
│  └─ Dockerfile
├─ docker-compose.yml
├─ create_dbs.py
├─ setup.sh
└─ README.md
```

## 已实现功能

- 用户登录 / 注册
- 学生与管理员角色区分
- 图书查询、添加、编辑、删除
- 借阅、归还、罚金支付
- 座位预约、取消预约、预约历史
- 管理员批量创建座位
- 同步日志查看
- 冲突详情查看与处理
- 同步统计图表
- 系统设置页

## 本地开发启动

推荐优先使用本地开发方式，当前文档按仓库现状维护。

### 1. 启动后端

```bash
cd backend

python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

macOS / Linux:

```bash
source .venv/bin/activate
```

安装依赖并启动：

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

后端默认地址：

- API: `http://localhost:8000`
- Swagger 文档: `http://localhost:8000/docs`

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端默认地址：

- 开发环境: `http://localhost:5173`

## Docker 说明

仓库中包含 `docker-compose.yml`，用于启动数据库、后端和前端容器。

```bash
docker-compose up -d --build
```

当前 `docker-compose.yml` 中已经配置：

- MySQL: `localhost:3307`
- PostgreSQL: `localhost:5433`
- SQL Server: `localhost:1434`
- Backend: `localhost:8000`

如果你准备继续维护 Docker 方式，建议优先核对：

- `frontend/Dockerfile`
- `docker-compose.yml`

确保前端容器端口映射与当前 Vite 配置一致。

## 前端说明

前端已从 Vue 重构为 React，当前结构更适合继续学习和维护：

- `src/main.jsx`: 项目入口
- `src/App.jsx`: 顶层应用入口
- `src/routes/AppRoutes.jsx`: 路由定义
- `src/layouts/Shell.jsx`: 后台布局
- `src/pages/*`: 页面组件
- `src/lib/api.js`: Axios 封装
- `src/lib/auth.js`: 登录态工具

## 后端说明

后端核心文件：

- `backend/app/main.py`: FastAPI 入口
- `backend/app/database.py`: 多数据库连接与初始化
- `backend/app/crud.py`: 主要业务逻辑
- `backend/app/consistency.py`: 一致性相关处理
- `backend/app/sync_manager.py`: 同步相关逻辑
- `backend/app/routers/`: 各业务 API

## 常用命令

### 前端

```bash
cd frontend
npm run dev
npm run build
npm run preview
```

### 后端

```bash
cd backend
uvicorn app.main:app --reload
```

## 说明

- 根目录 `package.json` 不是当前前端的主配置，前端请以 `frontend/package.json` 为准。
- 如果你正在把这个项目当作 React 学习项目，建议从 `frontend/src/pages/LoginPage.jsx` 和 `frontend/src/routes/AppRoutes.jsx` 开始阅读。
# library-system-react-
