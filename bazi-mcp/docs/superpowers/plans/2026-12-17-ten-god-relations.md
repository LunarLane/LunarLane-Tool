# 十神关系与象意扩展 Implementation Plan

 > **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** 扩展 getBaziDetail，追加按十神汇总的出现位置、男女命六亲象和多层通用象意。

**Architecture:** 将十神语义作为独立只读数据模块，将命局扫描与结果组装作为独立模块；bazi.ts 只负责调用组装函数并把结果追加到顶层。位置记录包括四柱、来源、天干、透干状态和藏干层级。

**Tech Stack:** TypeScript、现有 tyme4ts/cantian-tymext、Node 22 内置 test runner，避免新增依赖。

**Spec:** docs/superpowers/specs/2026-12-17-bazi-ten-gods-design.md

## Global Constraints

- 现有四柱、藏干、大运和 MCP 工具名称保持兼容；只追加顶层字段。
- 十神本体依照日主与目标天干的五行生克、阴阳关系计算。
- 六亲只是人物象的一部分；一个十神不得压缩成唯一六亲。
- 男女差异主要体现在人物象和六亲象，不改变十神本体。
- 返回十神关系说明：实际取象还需结合位置、旺衰、透藏、合冲和整体命局。
- 每个出现位置记录藏干层级：主气、中气、余气或 null。
- 生产代码必须在对应失败测试之后实现。

## Review Focus

- 男命与女命财星、官杀、食伤的六亲象不同；Task 1 和 Task 3 测试。
- 同一十神同时出现在天干和藏干时不能丢失位置；Task 2 测试。
- 藏干缺失项不能生成空位置；Task 2 测试。
- 未出现的十神不应进入汇总；Task 2 测试。
- 既有 getBaziDetail 字段不能被重命名或覆盖；Task 3 测试。

---

### Task 1: 建立语义目录和测试入口

**Files:** Create src/lib/tenGods.ts; Create src/lib/tenGods.test.ts; Modify package.json 增加 test 脚本。

**Interfaces:** TenGodName 联合类型、TenGodMeaning 类型、TEN_GOD_MEANINGS 只读映射。每项提供人物象、六亲象男命、六亲象女命、社会关系象、事物象、行为象、心理象、正向象意、失衡象意。

- [ ] 写失败测试：十个十神都有目录；比肩/劫财包含兄弟姐妹、伙伴或竞争者；男女命财星/官杀/食伤存在差异；数组非空。
- [ ] 运行 npm test -- --test-name-pattern=ten-gods，确认因模块或映射不存在而失败。
- [ ] 实现最小语义目录；象意使用常见/条件性表达，不写成必然命断。
- [ ] 重新运行聚焦测试，确认通过。

### Task 2: 实现命局位置收集与汇总

**Files:** Create src/lib/tenGodRelations.ts; Create src/lib/tenGodRelations.test.ts。

**Interfaces:** buildTenGodRelations(input: { eightChar: EightChar; gender: Gender }): TenGodRelations。结果包含 说明、日主、命局；命局只含实际出现的十神。位置类型为：位置、来源、天干、藏干层级（主气/中气/余气/null）、透干。

- [ ] 写失败测试：按年/月/日/时收集天干和藏干；同神多个位置保留；透干和层级正确；未出现者不出现；说明存在。
- [ ] 运行 npm test -- --test-name-pattern=relations，确认失败。
- [ ] 复用 tyme4ts 的 ten-star 结果，按稳定顺序扫描四柱天干和藏干，按 gender 选择六亲象。
- [ ] 重新运行聚焦测试，确认通过。

### Task 3: 接入 getBaziDetail

**Files:** Modify src/lib/bazi.ts；必要时 Modify src/index.ts；Create src/lib/bazi.integration.test.ts。

**Interfaces:** buildBazi 保留所有旧字段并追加 十神关系: buildTenGodRelations(...)；getBaziDetail 输入和工具名称不变。

- [ ] 写失败集成测试：男命和女命都保留性别、八字、四柱、大运，并出现十神关系；性别相关六亲象符合目录。
- [ ] 运行 npm test -- --test-name-pattern=bazi-detail，确认缺少字段而失败。
- [ ] 在 buildBazi 追加十神关系，保持 provider、旧字段和序列化形状不变。
- [ ] 运行 npm test 与 npm run tsc，确认通过。

### Task 4: 文档与最终验证

**Files:** Modify README.md；必要时 Modify src/mcp.ts 的工具描述。

- [ ] 增加十神关系字段、出现位置、藏干层级、男女命六亲象和常见取象说明。
- [ ] 运行 npm test、npm run tsc，并执行一个 README 样例确认 JSON 可序列化。
- [ ] 检查 diff：无旧字段破坏、无不必要依赖、Review Focus 全覆盖。

## Self-review

设计文档中的双层输出、男女差异、说明字段、藏干层级、兼容性和测试优先均已由 Tasks 1–4 覆盖；类型接口在 Task 1/2 定义并由 Task 3 消费；输出只包含实际出现的十神。