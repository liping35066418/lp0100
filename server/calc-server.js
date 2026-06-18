import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3860;

app.use(cors());
app.use(express.json());

const PACKAGE_TYPES = {
  daily: { label: '日卡', unit: '天' },
  weekly: { label: '周卡', unit: '周' },
  monthly: { label: '月卡', unit: '月' },
  yearly: { label: '年卡', unit: '年' }
};

const calculateSingleFee = (pkg, borrowDays, bookCount) => {
  if (!pkg.enabled) return null;

  if (borrowDays > pkg.durationDays || bookCount > pkg.borrowCount) {
    return {
      packageId: pkg.id,
      packageName: pkg.name,
      packageType: pkg.type,
      eligible: false,
      reason: borrowDays > pkg.durationDays
        ? `借阅时长${borrowDays}天超出套餐有效期${pkg.durationDays}天`
        : `借阅数量${bookCount}本超出套餐上限${pkg.borrowCount}本`
    };
  }

  const basePrice = pkg.price;
  const discountRate = pkg.discount || 1;
  const finalPrice = Number((basePrice * discountRate).toFixed(2));
  const savedAmount = Number((pkg.originalPrice - finalPrice).toFixed(2));

  const dailyBookCost = borrowDays > 0 ? Number((finalPrice / bookCount).toFixed(2)) : 0;
  const perDayCost = borrowDays > 0 ? Number((finalPrice / borrowDays).toFixed(2)) : 0;

  return {
    packageId: pkg.id,
    packageName: pkg.name,
    packageType: pkg.type,
    eligible: true,
    originalPrice: pkg.originalPrice,
    basePrice: basePrice,
    discountRate: discountRate,
    discountLabel: `${Math.round(discountRate * 10)}折`,
    finalPrice: finalPrice,
    savedAmount: savedAmount,
    perBookCost: dailyBookCost,
    perDayCost: perDayCost,
    benefits: pkg.benefits || [],
    durationDays: pkg.durationDays,
    borrowCount: pkg.borrowCount
  };
};

const findBestMatch = (fees, borrowDays, bookCount) => {
  const eligible = fees.filter(f => f && f.eligible);
  if (eligible.length === 0) return null;

  if (eligible.length === 1) return eligible[0];

  return eligible.sort((a, b) => {
    const aFlexibility = (a.durationDays - borrowDays) + (a.borrowCount - bookCount);
    const bFlexibility = (b.durationDays - borrowDays) + (b.borrowCount - bookCount);
    if (aFlexibility !== bFlexibility) return aFlexibility - bFlexibility;
    return a.finalPrice - b.finalPrice;
  })[0];
};

app.post('/api/calculate', (req, res) => {
  try {
    const { packages, borrowDays, bookCount } = req.body;

    if (!borrowDays || borrowDays <= 0) {
      return res.status(400).json({
        code: 400,
        data: null,
        message: '借阅天数必须大于0'
      });
    }

    if (!bookCount || bookCount <= 0) {
      return res.status(400).json({
        code: 400,
        data: null,
        message: '借阅数量必须大于0'
      });
    }

    if (!packages || packages.length === 0) {
      return res.status(400).json({
        code: 400,
        data: null,
        message: '无可用套餐配置'
      });
    }

    const allFees = packages.map(pkg => calculateSingleFee(pkg, borrowDays, bookCount));
    const eligibleFees = allFees.filter(f => f && f.eligible);
    const ineligibleFees = allFees.filter(f => f && !f.eligible);
    const bestMatch = findBestMatch(eligibleFees, borrowDays, bookCount);

    const suggestions = [];
    const hasDurationExceed = ineligibleFees.some(f => f.reason?.includes('时长'));
    const hasCountExceed = ineligibleFees.some(f => f.reason?.includes('数量'));

    if (hasDurationExceed && packages.length > 0) {
      const maxDuration = Math.max(...packages.map(p => p.durationDays));
      if (borrowDays > maxDuration) {
        suggestions.push({
          type: 'duration',
          message: `当前最大套餐有效期为${maxDuration}天，建议缩短借阅时长或咨询馆内定制服务`
        });
      }
    }

    if (hasCountExceed && packages.length > 0) {
      const maxCount = Math.max(...packages.map(p => p.borrowCount));
      if (bookCount > maxCount) {
        suggestions.push({
          type: 'count',
          message: `当前最大套餐可借阅${maxCount}本，建议分批借阅或升级定制套餐`
        });
      }
    }

    res.json({
      code: 0,
      data: {
        borrowDays,
        bookCount,
        eligibleFees,
        ineligibleFees,
        bestMatch,
        suggestions,
        hasEligible: eligibleFees.length > 0,
        matchCount: eligibleFees.length
      },
      message: '计算成功'
    });
  } catch (error) {
    console.error('[演算服务错误]', error);
    res.status(500).json({
      code: 500,
      data: null,
      message: `演算服务异常: ${error.message}`
    });
  }
});

app.post('/api/validate', (req, res) => {
  const { packages, borrowDays, bookCount } = req.body;
  const issues = [];

  if (borrowDays > 3650) {
    issues.push({ type: 'warn', message: '借阅时长超过10年，参数异常' });
  }
  if (bookCount > 10000) {
    issues.push({ type: 'warn', message: '借阅数量过大，参数异常' });
  }

  const maxDuration = Math.max(...(packages?.map(p => p.durationDays) || [0]));
  const maxCount = Math.max(...(packages?.map(p => p.borrowCount) || [0]));

  const blocked = borrowDays > maxDuration || bookCount > maxCount;

  res.json({
    code: 0,
    data: {
      borrowDays,
      bookCount,
      maxDuration,
      maxCount,
      blocked,
      blockReason: blocked
        ? borrowDays > maxDuration
          ? `借阅时长${borrowDays}天超出系统最大支持${maxDuration}天`
          : `借阅数量${bookCount}本超出系统最大支持${maxCount}本`
        : null,
      issues,
      valid: !blocked && issues.length === 0
    },
    message: '校验完成'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ code: 0, data: { status: 'ok', port: PORT, service: 'calculation' }, message: '服务正常' });
});

app.listen(PORT, () => {
  console.log(`[绘本馆-费用演算服务] 运行在 http://localhost:${PORT}`);
});
