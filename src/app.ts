import Koa, { Context, Next } from 'koa';
// 导入本地的 compose 函数进行测试
import compose from '../packages/compose/index';

const app = new Koa();

// 日志中间件
app.use(async (ctx: Context, next: Next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`${ctx.method} ${ctx.url} - ${ms}ms`);
});

// 错误处理中间件
app.use(async (ctx: Context, next: Next) => {
  try {
    await next();
  } catch (err) {
    console.error('Server error:', err);
    ctx.status = 500;
    ctx.body = 'Internal Server Error';
  }
});

// 测试自定义 compose 的路由
app.use(async (ctx: Context, next: Next) => {
  if (ctx.path === '/compose-test') {
    // 创建一些测试中间件
    const middleware1 = async (ctx: Context, next: Next) => {
      console.log('Middleware 1 - before');
      await next();
      console.log('Middleware 1 - after');
    };

    const middleware2 = async (ctx: Context, next: Next) => {
      console.log('Middleware 2 - before');
      await next();
      console.log('Middleware 2 - after');
    };

    const middleware3 = async (ctx: Context) => {
      console.log('Middleware 3 - executing');
      ctx.body = 'Compose test completed! Check console for logs.';
    };

    // 使用我们的自定义 compose
    const composedMiddleware = compose(middleware1, middleware2, middleware3);
    await composedMiddleware(ctx, async () => {});
    return;
  }
  await next();
});

// Hello World 路由
app.use(async (ctx: Context) => {
  if (ctx.path === '/') {
    ctx.body = 'Hello Koa with TypeScript!';
  } else if (ctx.path === '/json') {
    ctx.body = {
      message: 'Hello from Koa',
      timestamp: new Date().toISOString(),
      method: ctx.method,
      url: ctx.url
    };
  } else {
    ctx.status = 404;
    ctx.body = 'Not Found';
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`🚀 Koa server is running on http://localhost:${port}`);
  console.log(`📝 Try visiting:`);
  console.log(`   http://localhost:${port}/`);
  console.log(`   http://localhost:${port}/json`);
});

export default app;