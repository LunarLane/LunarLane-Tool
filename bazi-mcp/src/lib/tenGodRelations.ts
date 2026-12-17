import { EightChar, Gender, type HeavenStem } from 'tyme4ts';
import { TEN_GOD_MEANINGS, type TenGodMeaning, type TenGodName } from './tenGods.js';

export interface TenGodPosition {
  位置: string;
  来源: '天干' | '藏干';
  天干: string;
  藏干层级: '主气' | '中气' | '余气' | null;
  透干: boolean;
}

export interface TenGodRelations {
  说明: string;
  日主: string;
  命局: Partial<Record<TenGodName, TenGodMeaning & { 当前命盘六亲象: string[]; 出现位置: TenGodPosition[] }>>;
}

const positionLabel = (pillar: string, part: '干' | '支') => pillar + part;

const tenGodOf = (dayMaster: HeavenStem, stem: HeavenStem): TenGodName => {
  const name = dayMaster.getTenStar(stem).getName();
  if (!(name in TEN_GOD_MEANINGS)) {
    throw new Error('Unsupported ten-god name from tyme4ts: ' + name);
  }
  return name as TenGodName;
};

export const buildTenGodRelations = ({ eightChar, gender }: { eightChar: EightChar; gender: Gender }): TenGodRelations => {
  const dayMaster = eightChar.getDay().getHeavenStem();
  const orderedPillars = [
    { label: '年', cycle: eightChar.getYear() },
    { label: '月', cycle: eightChar.getMonth() },
    { label: '日', cycle: eightChar.getDay() },
    { label: '时', cycle: eightChar.getHour() },
  ];
  const result: TenGodRelations['命局'] = {};

  const addPosition = (stem: HeavenStem, position: TenGodPosition) => {
    const tenGod = tenGodOf(dayMaster, stem);
    const entry = result[tenGod] ??= {
      ...TEN_GOD_MEANINGS[tenGod],
      六亲象: {
        男命: [...TEN_GOD_MEANINGS[tenGod].六亲象.男命],
        女命: [...TEN_GOD_MEANINGS[tenGod].六亲象.女命],
      },
      当前命盘六亲象: [...(gender === 1 ? TEN_GOD_MEANINGS[tenGod].六亲象.男命 : TEN_GOD_MEANINGS[tenGod].六亲象.女命)],
      出现位置: [],
    };
    entry.出现位置.push(position);
  };

  for (const { label, cycle } of orderedPillars) {
    const heavenStem = cycle.getHeavenStem();
    addPosition(heavenStem, {
      位置: positionLabel(label, '干'), 来源: '天干', 天干: heavenStem.toString(), 藏干层级: null, 透干: true,
    });

    const branch = cycle.getEarthBranch();
    const hidden = [
      { stem: branch.getHideHeavenStemMain(), level: '主气' as const },
      { stem: branch.getHideHeavenStemMiddle(), level: '中气' as const },
      { stem: branch.getHideHeavenStemResidual(), level: '余气' as const },
    ];
    for (const { stem, level } of hidden) {
      if (stem) {
        addPosition(stem, {
          位置: positionLabel(label, '支'), 来源: '藏干', 天干: stem.toString(), 藏干层级: level, 透干: false,
        });
      }
    }
  }

  return {
    说明: '以下为十神常见象意，不代表必然结论；实际取象还需结合位置、旺衰、透藏、合冲和整体命局。',
    日主: dayMaster.toString(),
    命局: result,
  };
};
