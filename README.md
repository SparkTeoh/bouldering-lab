# ClimbLab 攀岩动画课堂

[打开课堂](https://bouldering.sparkliang.com/) · [八点对比](https://bouldering.sparkliang.com/#5/compare) · [后挂旗](https://bouldering.sparkliang.com/#26/compare) · [外倾墙](https://bouldering.sparkliang.com/#31) · [Dyno](https://bouldering.sparkliang.com/#dyno/1)

V0 至 V5 共 60 课，另有 10 节 Dyno 专题。每课都提供动作演示、力学解析、同步对比、自由练习与考题。打开「动作对比」可定格关键姿势。主课还能换一种岩点布局或动作条件，比较哪种走法更适合下一步。

学习进度保存在当前浏览器中。模型用几何与简化受力估算解释动作，不能预测个人能耗或真实落地风险。五项原理与动作阶段参考 [Dech 和 Kittel 的研究](https://www.mdpi.com/2411-5142/11/1/103)。详细资料、假设和限制见课堂内的「五大原理」。

## 运行与发布

直接打开仓库根目录的 `index.html` 可以离线使用。建议使用支持 WebGL 2 的浏览器。

修改源码后，用 Node.js 22 在仓库根目录运行以下命令。

```sh
npm ci --prefix lab
npm run build --prefix lab
npm test --prefix lab
npm run preview --prefix lab
```

预览地址为 [本机课堂](http://127.0.0.1:18769/)。构建同时更新根目录的 `index.html`、本机离线版 `lab/V0-V5.html` 与 `dist/index.html`。提交时将根目录的 `index.html` 与改动的源码一并提交。Netlify 从 `main` 分支取出已构建的主页，按 `netlify.toml` 仅发布 `dist`。

## 源码位置

- `lab/motion/lessons.txt` 与 `decisions.txt` 存放主课、对比问题和条件变化。
- `lab/motion/dyno.txt`、`dyno.js` 和 `dynoPanel.js` 负责飞跃动作、腾空轨迹与互动。
- `lab/motion/core.js`、`forces.js` 和 `stage.js` 负责关节姿势、力学估算和画面。
- `lab/src/` 提供人物、岩壁、图标及几何工具。Three.js 许可见 `lab/THREE-LICENSE.txt`。
- `lab/motion/verify.test.js` 检查课程、动作连续性、接触、轨迹与题目。
