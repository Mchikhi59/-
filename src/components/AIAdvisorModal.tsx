import React, { useState, useEffect } from 'react';
import { FireAnomaly } from '../types';
import { 
  Sparkles, 
  Bot, 
  Send, 
  Copy, 
  CheckCircle2, 
  ShieldAlert, 
  Download, 
  FileText, 
  Flame, 
  Wind, 
  RefreshCw, 
  Plane,
  Radio,
  Printer
} from 'lucide-react';

interface AIAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetFire: FireAnomaly | null;
  allFires: FireAnomaly[];
}

export const AIAdvisorModal: React.FC<AIAdvisorModalProps> = ({
  isOpen,
  onClose,
  targetFire,
  allFires,
}) => {
  const [analysisText, setAnalysisText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedFireId, setSelectedFireId] = useState<string>(targetFire?.id || '');

  useEffect(() => {
    if (targetFire) {
      setSelectedFireId(targetFire.id);
    } else if (allFires.length > 0) {
      setSelectedFireId(allFires[0].id);
    }
  }, [targetFire, allFires]);

  const runAIAnalysis = async (customQuestion?: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-fire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fireId: selectedFireId,
          customPrompt: customQuestion || customPrompt || undefined,
        }),
      });

      const data = await response.json();
      if (data.success && data.analysis) {
        setAnalysisText(data.analysis);
      } else {
        setAnalysisText('تعذر استخراج التحليل من النموذج الذكي: ' + (data.error || 'خطأ غير معروف'));
      }
    } catch (err: any) {
      setAnalysisText('حدث خطأ في الاتصال بالخادم: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !analysisText) {
      runAIAnalysis();
    }
  }, [isOpen, selectedFireId]);

  if (!isOpen) return null;

  const currentSelected = allFires.find((f) => f.id === selectedFireId) || targetFire;

  const handleCopy = () => {
    navigator.clipboard.writeText(analysisText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md font-['Cairo',sans-serif]">
      <div className="bg-slate-900 border border-purple-900/60 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border-b border-purple-800/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center shadow-lg shadow-purple-900/40">
              <Bot className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-1.5 font-['Tajawal',sans-serif]">
                  <span>المستشار التكتيكي الذكي لتحليل الاستشعار عن بعد</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 font-mono">
                    Gemini 3.7 Flash
                  </span>
                </h2>
              </div>
              <p className="text-xs text-purple-300/80">
                تقييم انتشار النيران بناءً على أقمار NASA/ESA وسرعة رياح الشهيلي والتضاريس الجبلية
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Target Fire Selector & Options */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">البؤرة المستهدفة للتحليل:</span>
            <select
              id="ai-target-fire-select"
              value={selectedFireId}
              onChange={(e) => {
                setSelectedFireId(e.target.value);
                setAnalysisText('');
              }}
              className="bg-slate-800 text-amber-300 font-bold border border-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
            >
              {allFires.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.wilaya} - {f.forestName} ({f.frp} MW | {f.status})
                </option>
              ))}
            </select>
          </div>

          {currentSelected && (
            <div className="flex items-center gap-3 text-slate-400">
              <span>القمر: <b className="text-cyan-300">{currentSelected.satellite}</b></span>
              <span>الرياح: <b className="text-indigo-300">{currentSelected.windSpeedKmh} كم/سا</b></span>
              <span>الحرارة: <b className="text-red-300">{currentSelected.temperatureC}°C</b></span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-900/50">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-3">
              <div className="relative">
                <RefreshCw className="w-10 h-10 text-purple-400 animate-spin" />
                <Flame className="w-4 h-4 text-amber-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-200">جاري المعالجة والتحليل الفضائي التكتيكي...</h4>
                <p className="text-xs text-slate-400 max-w-sm">
                  مطابقة بيانات الأشعة تحت الحمراء وطاقة الإشعاع FRP مع نماذج سرعة الرياح وتضاريس الكتلة الغابية.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/80 border border-purple-900/40 rounded-xl p-5 shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-bold text-slate-200">
                    تقرير التقييم التكتيكي والتوجيهات الميدانية (SitRep)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-purple-400" />
                        <span>نسخ التقرير</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handlePrint}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-300" />
                    <span>طباعة التقرير</span>
                  </button>
                </div>
              </div>

              {/* Analysis Text Content formatted */}
              <div className="prose prose-invert max-w-none text-slate-200 text-xs sm:text-sm leading-relaxed whitespace-pre-line font-['Tajawal',sans-serif]">
                {analysisText || 'انقر على زر إعادة التحليل لاستخراج تقرير الاستشعار عن بعد.'}
              </div>
            </div>
          )}

          {/* Quick Pre-Set Tactical Prompts */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-400 block">أسئلة واستفسارات تكتيكية مقترحة لخلية الأزمة:</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const q = 'ما هو التوقيت الأمثل لتدخل طائرات قاذفات الماء Beriev Be-200 والمسارات الجوية الآمنة؟';
                  setCustomPrompt(q);
                  runAIAnalysis(q);
                }}
                className="px-3 py-1.5 bg-slate-800/80 hover:bg-purple-900/60 text-slate-300 hover:text-purple-200 border border-slate-700/80 rounded-lg text-xs font-semibold transition text-right"
              >
                ✈️ التوقيت الأمثل لتدخل طائرات Beriev Be-200
              </button>

              <button
                onClick={() => {
                  const q = 'حدد بدقة خطة حماية القرى المأهولة بالسكان وطرق الإجلاء الوقائي والشرايين المرورية.';
                  setCustomPrompt(q);
                  runAIAnalysis(q);
                }}
                className="px-3 py-1.5 bg-slate-800/80 hover:bg-purple-900/60 text-slate-300 hover:text-purple-200 border border-slate-700/80 rounded-lg text-xs font-semibold transition text-right"
              >
                🛡️ خطة إخلاء القرى وتأمين الطرق الوطنية
              </button>

              <button
                onClick={() => {
                  const q = 'حلل تأثير رياح الشهيلي الجنوبية الحارة وانخفاض الرطوبة على تسارع الجبهة النارية خلال الـ 6 ساعات القادمة.';
                  setCustomPrompt(q);
                  runAIAnalysis(q);
                }}
                className="px-3 py-1.5 bg-slate-800/80 hover:bg-purple-900/60 text-slate-300 hover:text-purple-200 border border-slate-700/80 rounded-lg text-xs font-semibold transition text-right"
              >
                💨 أثر رياح الشهيلي خلال 6 ساعات القادمة
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Prompt Input */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
          <input
            id="ai-custom-prompt-input"
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runAIAnalysis()}
            placeholder="اكتب استفساراً تكتيكياً مخصصاً للمستشار الذكي (مثال: هل يتطلب الموقف استدعاء أرتال الدعم من الولايات المجاورة؟)..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <button
            id="btn-send-ai-prompt"
            onClick={() => runAIAnalysis()}
            disabled={loading}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-purple-900/40 flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">تحليل</span>
          </button>
        </div>
      </div>
    </div>
  );
};
