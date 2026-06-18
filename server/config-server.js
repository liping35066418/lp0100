import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 8860;
const DATA_FILE = path.join(__dirname, 'data', 'packages.json');

app.use(cors());
app.use(express.json());

const ensureDataDir = () => {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const defaultPackages = [
      {
        id: 'pkg-daily-001',
        type: 'daily',
        name: '日卡体验装',
        order: 1,
        borrowCount: 3,
        durationDays: 1,
        price: 29.9,
        originalPrice: 49.9,
        discount: 0.6,
        benefits: ['首次借阅赠绘本导读手册', '到店免费领绘本贴纸1张'],
        promoText: '单日畅读',
        promoStyle: { color: '#FF6B35', bgColor: '#FFF3EB', fontSize: 14, fontWeight: 'bold' },
        enabled: true
      },
      {
        id: 'pkg-weekly-001',
        type: 'weekly',
        name: '周卡畅读装',
        order: 2,
        borrowCount: 10,
        durationDays: 7,
        price: 99,
        originalPrice: 149,
        discount: 0.66,
        benefits: ['可一次带走10本绘本', '7天内不限次到店阅读', '赠亲子阅读指南电子版'],
        promoText: '热销推荐',
        promoStyle: { color: '#E91E63', bgColor: '#FCE4EC', fontSize: 14, fontWeight: 'bold' },
        enabled: true
      },
      {
        id: 'pkg-monthly-001',
        type: 'monthly',
        name: '月卡智享装',
        order: 3,
        borrowCount: 30,
        durationDays: 30,
        price: 299,
        originalPrice: 450,
        discount: 0.66,
        benefits: ['每月可借30本', '免费参加故事会2次', '生日月赠精美礼品'],
        promoText: '家长首选',
        promoStyle: { color: '#9C27B0', bgColor: '#F3E5F5', fontSize: 14, fontWeight: 'bold' },
        enabled: true
      },
      {
        id: 'pkg-yearly-001',
        type: 'yearly',
        name: '年卡至尊装',
        order: 4,
        borrowCount: 365,
        durationDays: 365,
        price: 2999,
        originalPrice: 5400,
        discount: 0.55,
        benefits: ['全年可借365本', '所有活动免费参加', '专属阅读顾问1对1', '年底赠年度阅读报告'],
        promoText: '超值特惠',
        promoStyle: { color: '#FFD700', bgColor: '#FFF8E1', fontSize: 16, fontWeight: 'bold' },
        enabled: true
      }
    ];
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultPackages, null, 2), 'utf-8');
  }
};

ensureDataDir();

const readPackages = () => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const writePackages = (packages) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(packages, null, 2), 'utf-8');
};

app.get('/api/packages', (req, res) => {
  const packages = readPackages();
  res.json({ code: 0, data: packages, message: 'success' });
});

app.get('/api/packages/:id', (req, res) => {
  const { id } = req.params;
  const packages = readPackages();
  const pkg = packages.find(p => p.id === id);
  if (!pkg) {
    return res.status(404).json({ code: 404, data: null, message: '套餐不存在' });
  }
  res.json({ code: 0, data: pkg, message: 'success' });
});

app.post('/api/packages', (req, res) => {
  const packages = readPackages();
  const newPackage = {
    ...req.body,
    id: `pkg-${Date.now()}`,
    order: packages.length + 1
  };
  packages.push(newPackage);
  writePackages(packages);
  res.json({ code: 0, data: newPackage, message: '创建成功' });
});

app.put('/api/packages/:id', (req, res) => {
  const { id } = req.params;
  const packages = readPackages();
  const index = packages.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ code: 404, data: null, message: '套餐不存在' });
  }
  packages[index] = { ...packages[index], ...req.body, id };
  writePackages(packages);
  res.json({ code: 0, data: packages[index], message: '更新成功' });
});

app.put('/api/packages/order/reorder', (req, res) => {
  const { reorderedIds } = req.body;
  const packages = readPackages();
  const reorderedPackages = reorderedIds.map((id, idx) => {
    const pkg = packages.find(p => p.id === id);
    return pkg ? { ...pkg, order: idx + 1 } : null;
  }).filter(Boolean);
  writePackages(reorderedPackages);
  res.json({ code: 0, data: reorderedPackages, message: '排序更新成功' });
});

app.delete('/api/packages/:id', (req, res) => {
  const { id } = req.params;
  let packages = readPackages();
  const originalLength = packages.length;
  packages = packages.filter(p => p.id !== id);
  if (packages.length === originalLength) {
    return res.status(404).json({ code: 404, data: null, message: '套餐不存在' });
  }
  packages = packages.map((pkg, idx) => ({ ...pkg, order: idx + 1 }));
  writePackages(packages);
  res.json({ code: 0, data: { id }, message: '删除成功' });
});

app.listen(PORT, () => {
  console.log(`[绘本馆-计费配置服务] 运行在 http://localhost:${PORT}`);
});
