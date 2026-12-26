export const stages=['基础移动','支撑与脚法','旋转与平衡','外倾墙控制','勾点与动量','综合解题'];
export const principles=[
 ['最佳接触','这个点能往哪边用力？','先看手指能扣住的边和鞋能压住的面。脚向下踩，台阶才会向上托你。换成侧边，方向也要跟着变。','怎样读手点',19],
 ['维持稳定','松手以后，身体会往哪边转？','静止时，外力和外力矩都需要互相抵消。只留两点时，想象把两点连成门轴，看重力有没有把人转出去。','开门效应',22],
 ['转移重心','怎样让准备移动的脚变轻？','先让其他支点接过它的负担。再去够下一点。接稳时身体可以已经在为下一次移动做准备。','八个岩点',5],
 ['从腿启动','哪一条腿能把肩送高？','让新脚踩稳，髋跟到能发力的位置，然后伸腿。手可以先抓到高处，同时由腿负责推动身体。','腿部启动',7],
 ['选择速度','哪一步要慢，哪一步能借势？','小脚点要留时间对准。难以停住的区间可以带着速度经过，接点之后还要有空间把身体减速。','动静转换',56]
];
export const keywords=['wall','gravity','load','center of mass','8点 八点 手脚顺序','unweight','legs','straight arms','toe','sequence','support','shift','diagonal','same side','edge','smearing','swap','distance','direction','reading','torque','barn door','frontal rotational','hip rotation 转髋','flag','back flag','inside flag','side pull','gaston undercling','overhang','gravity overhang','body tension overhang','foot tension overhang','cut loose overhang','hip overhang','drop knee','high step','rock over','heel hook','static dynamic','heel hook','toe hook','heel toe cam','bicycle','compression','counter pressure','deadpoint','swing momentum','catch','linking','holds','edge','sloper','multiple','path','dynamic','roof overhang','arm span','beta','route reading'];
export const assumptions=`<h3>怎样读画面里的数值</h3>
<p>黄色点是按人体分段质量估计的全身重心，含躯干、头部与四肢。红箭头代表重力，蓝色沿墙，绿色垂直墙面。墙角从竖直量起，正数为外倾。正视图可能把离墙方向缩成一点，可切到侧面。</p>
<p>静止时，所有外力相加为零，各力对同一参考点的力矩相加也为零。沿墙重力 = 体重力 × cos θ，离墙重力 = 体重力 × sin θ。绕轴重力矩取重心相对支点的位置与重力的叉积在轴上的投影。示例按 60 kg、9.81 m/s² 计算。</p>
<h3>手脚百分比从哪里来</h3>
<p>绿色接触箭头表示岩点对人的反力，百分比只取相对地面的竖直分量，负数表示向下。直墙双列对齐且为普通点时，假设没有侧向力，两列手脚分担比相同。左右承重按力矩平衡求出，双脚总份额由你指定。双手水平拉力合计等于体重力乘重心离支点距离，再除以手脚高度差。</p>
<p>其他布局按岩点类型给出理想化受力方向和摩擦范围。带边台阶可以通过摩擦提供有限的向墙分量，光滑坡面只能推。各接触按上述方向建立力的约束，用非负系数近似平衡重力及力矩。力按体重力归一，力矩另除以约 71 cm。合并残差不超过 0.045 时显示一个示例解。无解也可能是模型或迭代限制。勾点、倒抓和夹点作简化。没有手指强度上限。手实际承重、关节负荷和能耗都无法从这些数字确定。</p>
<h3>动作和考题的边界</h3>
<p>示范、摆动与接点为关键姿势之间的三维动画。姿势用固定骨长和弯曲方向求解，不做全身碰撞检测、组织受力或跌落预测。速度与节奏为教学编排。力学视图把每一帧看作暂停的理想静态姿势。个人比例调整仅用于观察可达性。操作题检查题目指定的几何或力学条件，不保证整条线可爬、最优或安全。</p>
<p>真实尝试遵守岩馆规定，从低位、稳固大点开始。勾脚、降膝和动态动作请先向现场教练学习，疼痛或卡脚时停止。V 级是学习顺序建议，不能用网页得分推断真正在馆内的等级。</p>`;
export const refs=`<h3>原理和资料</h3>
<p>Dech 与 Kittel 于 2026 年 2 月提出五条原则、三阶段动作模型，并按骨盆方向区分正身与旋转技巧。见 <a target="_blank" rel="noopener" href="https://www.mdpi.com/2411-5142/11/1/103">Biomechanical Principles and Techniques</a>，尤其是图 2、图 3 和附表 A1。例题、模型、分级及动画均为本课的教学设计。</p>
<p>《攀岩技術教本詳細圖解》可按印刷页码查阅。重心与手脚分担见 12–23 页，手点 24–44 页，脚法 46–63 页，平衡和挂旗 72–87 页，反向压力 100–109 页，动态 112–117 页，读线及陡壁 128–155 页。</p>
<p>补充阅读有 <a target="_blank" rel="noopener" href="https://www.rei.com/learn/expert-advice/climbing-techniques.html">REI 的动作与脚法</a>、Climbing 的 <a target="_blank" rel="noopener" href="https://www.climbing.com/skills/rock-climbing-how-to-heel-hook/">脚跟勾点</a>、<a target="_blank" rel="noopener" href="https://www.climbing.com/skills/rock-climbing-technique-foot-toe-hooks-tips/">脚背勾点</a>和 <a target="_blank" rel="noopener" href="https://www.climbing.com/skills/tech-tips-technique-the-heel-toe-cam/">跟趾夹持</a>。</p>`;
export const flightNotes=`<h3>Dyno 如何计算</h3>
<p>直墙，厘米建模，重心按人体分段质量估计。画面播放为分段慢放，刻度只表示动作阶段。真正无接触的时间按毫秒显示。仅腾空段按恒定重力加速度 9.81 m/s² 计算。蓝箭头在飞跃课表示速度。拍点用理想化瞬时冲量分成两段飞行。没有腾空的留手对照、踏入、蹬伸、接触和回摆都由关键姿势编排。</p>
<p>接点标记反映几何接触，无法证明握得住。力学页用假设的质量、推力持续时间和竖直速度变化说明平均净力。它无法测量真实动作、肌肉负荷、单手冲击峰值或能耗。以少重复拉起、抓稳后能续走等可观察现象比较动作。没有通用的最佳角度、最省力动作或安全阈值。</p>
<p>Fuss 与 Niegl 的<a href="https://doi.org/10.1007/s12283-010-0052-1" target="_blank" rel="noopener">双手飞跃研究</a>观察了 9 名有经验的攀爬者。成功尝试中可见重心到顶前就接触。样本和动作有限，不能推成统一的接点时刻。关于落地区与风险，请参考 <a href="https://www.mountain-training.org/media/de4l1n51/accessbook-6-bouldering-2024_en.pdf" target="_blank" rel="noopener">Mountain Training 收录的抱石安全指引</a>。</p>`;
