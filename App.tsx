import React, { useState, useEffect } from 'react';
import { Background } from './components/Background';
import { Question, QuestionFile, ViewState, QuestionType } from './types';
import { 
  Play, 
  Settings, 
  Save, 
  X, 
  Plus, 
  FileText, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  HelpCircle, 
  Eye, 
  EyeOff,
  Trash2,
  Menu,
  Smile,
  Frown,
  ArrowUp,
  ArrowDown,
  ListChecks,
  AlignLeft
} from 'lucide-react';

const INITIAL_QUESTION: Question = {
  id: '',
  type: 'MULTIPLE_CHOICE',
  text: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  correctAnswerText: '',
  explanation: ''
};

function App() {
  // --- State ---
  const [currentView, setCurrentView] = useState<ViewState>('HOME');
  const [files, setFiles] = useState<QuestionFile[]>(() => {
    const saved = localStorage.getItem('obay_app_files');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Editor State
  const [editingQuestion, setEditingQuestion] = useState<Question>(INITIAL_QUESTION);
  
  // File Details State (for reordering/deleting)
  const [editingFileQuestions, setEditingFileQuestions] = useState<Question[]>([]);
  
  // Quiz State
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  // Quiz State: Store answers. 
  // For MC: number (index). 
  // For Essay: { text: string, isCorrect: boolean }
  const [userAnswers, setUserAnswers] = useState<Record<number, any>>({});
  
  // Temp state for essay input in quiz
  const [essayInput, setEssayInput] = useState('');
  
  const [showExplanation, setShowExplanation] = useState(false);

  // File Select State
  const [newFileName, setNewFileName] = useState('');

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('obay_app_files', JSON.stringify(files));
  }, [files]);

  // Reset essay input when question changes
  useEffect(() => {
    setEssayInput('');
  }, [currentQuestionIndex, activeFileId]);

  // --- Handlers ---

  const handleCreateNewQuestion = () => {
    setEditingQuestion({ ...INITIAL_QUESTION, id: Date.now().toString() });
    setCurrentView('QUESTION_TYPE_SELECT');
  };

  const selectQuestionType = (type: QuestionType) => {
    setEditingQuestion(prev => ({ ...prev, type }));
    setCurrentView('EDITOR');
  };

  const saveQuestionToTemp = () => {
    if (!editingQuestion.text.trim()) {
      alert('الرجاء كتابة السؤال');
      return;
    }

    if (editingQuestion.type === 'MULTIPLE_CHOICE') {
        if (editingQuestion.options.some(opt => !opt.trim())) {
          alert('الرجاء ملء جميع الاختيارات');
          return;
        }
    } else if (editingQuestion.type === 'ESSAY') {
        if (!editingQuestion.correctAnswerText?.trim()) {
            alert('الرجاء كتابة الإجابة النموذجية');
            return;
        }
    }
    
    setCurrentView('FILE_SELECT_FOR_SAVE');
  };

  // Prepare questions for editing (reorder/delete) before final save
  const openFileDetailsForSave = (fileId: string) => {
    setActiveFileId(fileId);
    const file = files.find(f => f.id === fileId);
    if (file) {
        setEditingFileQuestions([...file.questions, editingQuestion]);
        setCurrentView('FILE_DETAILS');
    }
  };

  const createNewFileAndProceed = () => {
    if (!newFileName.trim()) return;
    
    const newFile: QuestionFile = {
      id: Date.now().toString(),
      name: newFileName,
      questions: []
    };
    
    setFiles(prev => [...prev, newFile]);
    setNewFileName('');
    
    setActiveFileId(newFile.id);
    setEditingFileQuestions([editingQuestion]);
    setCurrentView('FILE_DETAILS');
  };

  const saveFileChanges = () => {
      if (!activeFileId) return;
      
      const updatedFiles = files.map(f => {
          if (f.id === activeFileId) {
              return { ...f, questions: editingFileQuestions };
          }
          return f;
      });
      
      setFiles(updatedFiles);
      setEditingQuestion(INITIAL_QUESTION); 
      alert('تم حفظ التغييرات بنجاح');
      setCurrentView('HOME');
  };

  // File Details Handlers
  const moveQuestion = (index: number, direction: 'up' | 'down') => {
      const newQuestions = [...editingFileQuestions];
      if (direction === 'up' && index > 0) {
          [newQuestions[index], newQuestions[index - 1]] = [newQuestions[index - 1], newQuestions[index]];
      } else if (direction === 'down' && index < newQuestions.length - 1) {
          [newQuestions[index], newQuestions[index + 1]] = [newQuestions[index + 1], newQuestions[index]];
      }
      setEditingFileQuestions(newQuestions);
  };

  const deleteQuestionFromList = (index: number) => {
      if (window.confirm('هل أنت متأكد من حذف هذا السؤال؟')) {
          const newQuestions = editingFileQuestions.filter((_, i) => i !== index);
          setEditingFileQuestions(newQuestions);
      }
  };

  // Quiz Handlers
  const startQuiz = (fileId: string) => {
    setActiveFileId(fileId);
    setCurrentQuestionIndex(0);
    setUserAnswers({}); 
    setShowExplanation(false);
    setEssayInput('');
    setCurrentView('QUIZ');
  };

  const handleOptionSelect = (index: number) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: index
    }));
  };

  const submitEssayAnswer = (correctAnswer: string) => {
      if (!essayInput.trim()) return;
      
      // Simple normalization for basic Arabic matching (remove extra spaces)
      const isCorrect = essayInput.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
      
      setUserAnswers(prev => ({
          ...prev,
          [currentQuestionIndex]: {
              text: essayInput,
              isCorrect: isCorrect
          }
      }));
  };

  const nextQuestion = () => {
    const activeFile = files.find(f => f.id === activeFileId);
    if (activeFile && currentQuestionIndex < activeFile.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setShowExplanation(false);
      setEssayInput('');
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setShowExplanation(false);
      setEssayInput('');
    }
  };

  // --- Render Functions ---

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center h-screen space-y-12 p-4">
      <h1 className="text-6xl font-bold font-serif text-islamic-gold mb-8 drop-shadow-sm text-center leading-relaxed">
        تطبيق الأستاذ<br/>Obay
      </h1>
      
      <div className="grid gap-6 w-full max-w-md">
        <button 
          onClick={() => setCurrentView('FILE_SELECT_FOR_PLAY')}
          className="group relative flex items-center justify-between p-6 bg-white border-2 border-islamic-gold rounded-2xl hover:bg-islamic-gold hover:text-white text-islamic-dark transition-all duration-300 transform hover:scale-105 shadow-xl"
        >
          <div className="flex items-center gap-4">
            <span className="text-3xl"><Play className="fill-current" /></span>
            <span className="text-2xl font-bold">ابدأ الاختبار</span>
          </div>
          <ChevronLeft className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        <button 
          onClick={handleCreateNewQuestion}
          className="group relative flex items-center justify-between p-6 bg-white border-2 border-islamic-gold/50 rounded-2xl hover:border-islamic-gold hover:bg-islamic-dark hover:text-white text-islamic-dark transition-all duration-300 transform hover:scale-105 shadow-xl"
        >
          <div className="flex items-center gap-4">
            <span className="text-3xl"><Settings className="animate-spin-slow" /></span>
            <span className="text-2xl font-bold">تخصيص سؤال</span>
          </div>
          <ChevronLeft className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </div>
      
      <div className="absolute bottom-4 text-islamic-dark/40 text-sm">
        تطبيق Obay التعليمي
      </div>
    </div>
  );

  const renderQuestionTypeSelect = () => (
    <div className="flex flex-col items-center justify-center h-screen space-y-8 p-4">
        <div className="flex items-center justify-between w-full max-w-2xl mb-4">
            <h2 className="text-3xl font-bold text-islamic-dark font-serif">اختر نوع السؤال</h2>
            <button onClick={() => setCurrentView('HOME')} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-8 h-8 text-islamic-dark" />
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
            <button 
                onClick={() => selectQuestionType('MULTIPLE_CHOICE')}
                className="flex flex-col items-center justify-center gap-4 p-8 bg-white border-2 border-islamic-gold/30 rounded-3xl hover:border-islamic-gold hover:shadow-xl transition-all group"
            >
                <div className="w-20 h-20 bg-islamic-gold/10 rounded-full flex items-center justify-center group-hover:bg-islamic-gold group-hover:text-white transition-colors text-islamic-gold">
                    <ListChecks className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-islamic-dark">اختياري</h3>
                <p className="text-gray-500 text-center">سؤال مع 4 اختيارات محددة</p>
            </button>

            <button 
                onClick={() => selectQuestionType('ESSAY')}
                className="flex flex-col items-center justify-center gap-4 p-8 bg-white border-2 border-islamic-gold/30 rounded-3xl hover:border-islamic-gold hover:shadow-xl transition-all group"
            >
                <div className="w-20 h-20 bg-islamic-gold/10 rounded-full flex items-center justify-center group-hover:bg-islamic-gold group-hover:text-white transition-colors text-islamic-gold">
                    <AlignLeft className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-islamic-dark">مقالي / أكمل</h3>
                <p className="text-gray-500 text-center">سؤال يتطلب كتابة الإجابة</p>
            </button>
        </div>
    </div>
  );

  const renderEditor = () => (
    <div className="max-w-3xl mx-auto pt-10 px-4 pb-20 h-screen overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-islamic-dark font-serif">
                {editingQuestion.type === 'MULTIPLE_CHOICE' ? 'سؤال اختياري جديد' : 'سؤال مقالي جديد'}
            </h2>
        </div>
        <button onClick={() => setCurrentView('HOME')} className="text-red-500 hover:text-red-700 bg-red-100 p-2 rounded-full">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-6 bg-white p-8 rounded-3xl border border-islamic-gold/30 shadow-xl">
        {/* Question Text */}
        <div className="space-y-2">
          <label className="block text-islamic-dark text-lg font-bold">نص السؤال</label>
          <div className="flex gap-2">
            <textarea 
              value={editingQuestion.text}
              onChange={(e) => setEditingQuestion({...editingQuestion, text: e.target.value})}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl p-4 text-xl focus:ring-2 focus:ring-islamic-gold focus:border-transparent outline-none resize-none h-32 text-islamic-dark"
              placeholder="اكتب السؤال هنا..."
            />
          </div>
        </div>

        {/* Conditional Inputs based on Type */}
        {editingQuestion.type === 'MULTIPLE_CHOICE' ? (
             <div className="space-y-4">
             <label className="block text-islamic-dark text-lg font-bold">الخيارات (حدد الإجابة الصحيحة)</label>
             {editingQuestion.options.map((opt, idx) => (
               <div key={idx} className="flex items-center gap-4">
                 <button
                   onClick={() => setEditingQuestion({...editingQuestion, correctOptionIndex: idx})}
                   className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                     editingQuestion.correctOptionIndex === idx 
                       ? 'bg-islamic-gold border-islamic-gold text-white' 
                       : 'border-gray-300 hover:border-islamic-gold text-gray-400'
                   }`}
                 >
                   {editingQuestion.correctOptionIndex === idx && <Check className="w-6 h-6" />}
                 </button>
                 <div className="flex-1">
                   <input
                       type="text"
                       value={opt}
                       onChange={(e) => {
                       const newOptions = [...editingQuestion.options];
                       newOptions[idx] = e.target.value;
                       setEditingQuestion({...editingQuestion, options: newOptions});
                       }}
                       className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 focus:border-islamic-gold outline-none text-islamic-dark"
                       placeholder={`الخيار ${idx + 1}`}
                   />
                 </div>
               </div>
             ))}
           </div>
        ) : (
            <div className="space-y-4">
                <label className="block text-islamic-dark text-lg font-bold">الإجابة النموذجية</label>
                <input
                    type="text"
                    value={editingQuestion.correctAnswerText || ''}
                    onChange={(e) => setEditingQuestion({...editingQuestion, correctAnswerText: e.target.value})}
                    className="w-full bg-green-50 border border-green-200 rounded-xl p-4 text-lg focus:border-green-500 outline-none text-islamic-dark"
                    placeholder="اكتب الإجابة الصحيحة هنا..."
                />
                <p className="text-sm text-gray-500">سيقوم الطالب بكتابة الإجابة، وسيتحقق النظام من مطابقتها لما كتبته هنا.</p>
            </div>
        )}

        {/* Explanation */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="text-islamic-gold w-5 h-5" />
            <label className="block text-islamic-dark text-lg font-bold">شرح الإجابة (اختياري)</label>
          </div>
           <div className="flex gap-2">
                <textarea 
                    value={editingQuestion.explanation}
                    onChange={(e) => setEditingQuestion({...editingQuestion, explanation: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl p-4 focus:border-islamic-gold outline-none h-24 resize-none text-islamic-dark"
                    placeholder="اكتب شرحاً يظهر للطالب بعد الحل..."
                />
           </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <button 
            onClick={saveQuestionToTemp}
            className="flex-1 bg-islamic-gold text-white font-bold py-4 rounded-xl hover:bg-yellow-600 transition-colors flex items-center justify-center gap-2 shadow-lg"
          >
            <Save className="w-5 h-5" />
            حفظ ومتابعة
          </button>
          <button 
            onClick={() => setCurrentView('HOME')}
            className="flex-1 border-2 border-red-200 text-red-500 font-bold py-4 rounded-xl hover:bg-red-50 transition-colors"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );

  const renderFileSelect = (mode: 'SAVE' | 'PLAY') => (
    <div className="max-w-2xl mx-auto pt-10 px-4 h-screen flex flex-col">
       <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-islamic-dark font-serif">
            {mode === 'SAVE' ? 'اختر ملفاً لحفظ السؤال' : 'اختر ملفاً لبدء الاختبار'}
        </h2>
        <button onClick={() => setCurrentView(mode === 'SAVE' ? 'EDITOR' : 'HOME')} className="text-islamic-dark hover:text-islamic-gold">
          <X className="w-8 h-8" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-20">
        {mode === 'SAVE' && (
            <div className="bg-white border-2 border-dashed border-islamic-gold/50 rounded-xl p-4 flex gap-2 shadow-sm">
                <input 
                    type="text" 
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="اسم ملف جديد..."
                    className="flex-1 bg-transparent outline-none text-islamic-dark placeholder-gray-400"
                />
                <button 
                    onClick={createNewFileAndProceed}
                    disabled={!newFileName.trim()}
                    className="bg-islamic-green hover:bg-islamic-green/80 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                >
                    إنشاء وحفظ
                </button>
            </div>
        )}

        {files.length === 0 ? (
            <div className="text-center text-gray-400 py-10 font-bold">
                لا توجد ملفات حالياً
            </div>
        ) : (
            files.map(file => (
                <button
                    key={file.id}
                    onClick={() => mode === 'SAVE' ? openFileDetailsForSave(file.id) : startQuiz(file.id)}
                    className="w-full flex items-center justify-between bg-white border border-gray-200 p-6 rounded-xl hover:border-islamic-gold hover:shadow-md transition-all group text-islamic-dark"
                >
                    <div className="flex items-center gap-4">
                        <FileText className="w-6 h-6 text-islamic-gold" />
                        <span className="text-xl font-bold">{file.name}</span>
                        <span className="text-sm text-gray-500">({file.questions.length} سؤال)</span>
                    </div>
                    {mode === 'SAVE' ? <Plus className="w-6 h-6 text-gray-400 group-hover:text-islamic-gold" /> : <Play className="w-6 h-6 text-gray-400 group-hover:text-islamic-gold" />}
                </button>
            ))
        )}
      </div>
    </div>
  );

  const renderFileDetails = () => (
      <div className="max-w-2xl mx-auto pt-10 px-4 h-screen flex flex-col">
          <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-islamic-dark font-serif">ترتيب وإدارة الأسئلة</h2>
              <button onClick={() => setCurrentView('FILE_SELECT_FOR_SAVE')} className="text-gray-500 hover:text-gray-700">
                  <X className="w-8 h-8" />
              </button>
          </div>
          
          <div className="mb-4 text-sm text-gray-500">
              قم بترتيب الأسئلة أو حذفها قبل الحفظ النهائي
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pb-20 pr-1">
              {editingFileQuestions.map((q, idx) => (
                  <div key={idx} className={`flex items-center gap-4 bg-white border p-4 rounded-xl transition-all ${q.id === editingQuestion.id ? 'border-islamic-gold ring-1 ring-islamic-gold bg-yellow-50/50' : 'border-gray-200'}`}>
                      <div className="flex flex-col gap-1">
                          <button 
                            onClick={() => moveQuestion(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                          >
                              <ArrowUp className="w-5 h-5 text-gray-600" />
                          </button>
                          <button 
                            onClick={() => moveQuestion(idx, 'down')}
                            disabled={idx === editingFileQuestions.length - 1}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-30"
                          >
                              <ArrowDown className="w-5 h-5 text-gray-600" />
                          </button>
                      </div>
                      
                      <div className="flex-1">
                          <div className="flex items-center gap-2">
                             {q.type === 'ESSAY' && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">مقالي</span>}
                             {q.type === 'MULTIPLE_CHOICE' && <span className="bg-orange-100 text-orange-800 text-xs px-2 py-0.5 rounded">اختياري</span>}
                             <p className="font-bold text-islamic-dark line-clamp-1">{q.text}</p>
                          </div>
                          <span className="text-xs text-gray-400">السؤال {idx + 1}</span>
                      </div>
                      
                      <button 
                        onClick={() => deleteQuestionFromList(idx)}
                        className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors"
                      >
                          <Trash2 className="w-5 h-5" />
                      </button>
                  </div>
              ))}
              
              {editingFileQuestions.length === 0 && (
                  <div className="text-center py-10 text-gray-400">لا توجد أسئلة</div>
              )}
          </div>
          
          <div className="py-6 border-t border-gray-100 bg-islamic-light/90 backdrop-blur">
              <button 
                onClick={saveFileChanges}
                className="w-full bg-islamic-gold text-white font-bold py-4 rounded-xl hover:bg-yellow-600 transition-colors shadow-lg flex items-center justify-center gap-2"
              >
                  <Save className="w-5 h-5" />
                  حفظ الترتيب والإنهاء
              </button>
          </div>
      </div>
  );

  const renderQuiz = () => {
    const activeFile = files.find(f => f.id === activeFileId);
    if (!activeFile || activeFile.questions.length === 0) return <div>Error loading quiz</div>;

    const question = activeFile.questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === activeFile.questions.length - 1;
    
    // Get Answer data
    const answerData = userAnswers[currentQuestionIndex];
    const isAnswered = answerData !== undefined;

    return (
      <div className="h-screen flex flex-col max-w-4xl mx-auto p-4 overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between mb-4">
            <button onClick={() => setCurrentView('HOME')} className="p-2 hover:bg-gray-100 rounded-full text-islamic-gold">
                <Menu className="w-6 h-6" />
            </button>
            <div className="text-xl font-bold text-islamic-gold">
                السؤال {currentQuestionIndex + 1} / {activeFile.questions.length}
            </div>
            <div className="w-10"></div>
        </div>

        {/* Question Card */}
        <div className="flex-1 overflow-y-auto px-1 scrollbar-hide">
             <div className="bg-white/90 backdrop-blur-xl border-2 border-islamic-gold/20 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden mb-4">
                <div className="absolute top-0 left-0 w-20 h-20 bg-islamic-gold/10 rounded-br-full"></div>
                
                <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 leading-relaxed font-serif text-islamic-dark">
                    {question.text}
                </h2>

                {/* Render Multiple Choice Options */}
                {question.type === 'MULTIPLE_CHOICE' && (
                    <div className="grid gap-3 md:gap-4">
                        {question.options.map((opt, idx) => {
                            const isSelected = answerData === idx;
                            const isCorrect = question.correctOptionIndex === idx;
                            
                            let buttonStyle = "border-gray-200 hover:bg-gray-50 text-islamic-dark";
                            
                            if (isSelected) {
                                if (isCorrect) {
                                    buttonStyle = "bg-green-600 border-green-600 text-white shadow-md transform scale-[1.02]";
                                } else {
                                    buttonStyle = "bg-red-600 border-red-600 text-white shadow-md";
                                }
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleOptionSelect(idx)}
                                    className={`p-4 text-lg rounded-xl border-2 transition-all duration-200 text-right flex items-center justify-between ${buttonStyle}`}
                                >
                                    <span className="flex-1">{opt}</span>
                                    {isSelected && isCorrect && <Check className="w-6 h-6 flex-shrink-0" />}
                                    {isSelected && !isCorrect && <X className="w-6 h-6 flex-shrink-0" />}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Render Essay Input */}
                {question.type === 'ESSAY' && (
                    <div className="space-y-4">
                        {!isAnswered ? (
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    value={essayInput}
                                    onChange={(e) => setEssayInput(e.target.value)}
                                    placeholder="اكتب إجابتك هنا..."
                                    className="w-full bg-gray-50 border-2 border-gray-300 rounded-xl p-4 text-xl outline-none focus:border-islamic-gold"
                                    onKeyDown={(e) => e.key === 'Enter' && submitEssayAnswer(question.correctAnswerText || '')}
                                />
                                <button
                                    onClick={() => submitEssayAnswer(question.correctAnswerText || '')}
                                    disabled={!essayInput.trim()}
                                    className="w-full bg-islamic-gold text-white font-bold py-3 rounded-xl hover:bg-yellow-600 transition-colors disabled:opacity-50"
                                >
                                    تأكيد الإجابة
                                </button>
                            </div>
                        ) : (
                            <div className={`p-6 rounded-xl border-2 text-center ${answerData.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                <div className="text-xl font-bold mb-2">إجابتك:</div>
                                <div className="text-2xl mb-4">{answerData.text}</div>
                                {answerData.isCorrect ? (
                                    <div className="flex items-center justify-center gap-2 text-green-600 font-bold">
                                        <Check className="w-6 h-6" />
                                        <span>إجابة صحيحة!</span>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-center gap-2 text-red-500 font-bold">
                                            <X className="w-6 h-6" />
                                            <span>إجابة خاطئة</span>
                                        </div>
                                        <div className="text-gray-600">
                                            الإجابة الصحيحة هي: <span className="font-bold text-islamic-dark">{question.correctAnswerText}</span>
                                        </div>
                                    </div>
                                )}
                                <button 
                                    onClick={() => {
                                        setUserAnswers(prev => {
                                            const newState = {...prev};
                                            delete newState[currentQuestionIndex];
                                            return newState;
                                        });
                                        setEssayInput(answerData.text);
                                    }}
                                    className="mt-4 text-sm text-gray-500 underline hover:text-gray-700"
                                >
                                    حاول مرة أخرى
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Common Feedback Section */}
                {isAnswered && (
                    <div className="mt-8 animate-pulse-slow">
                        {/* Smile/Frown handled inside Essay block for Essay, but let's keep general for MC */}
                        {question.type === 'MULTIPLE_CHOICE' && (
                             <div className="flex items-center justify-center gap-4 mb-4">
                                {answerData === question.correctOptionIndex ? (
                                    <div className="flex items-center gap-2 text-green-600 text-2xl font-bold">
                                        <Smile className="w-10 h-10" />
                                        <span>أحسنت! إجابة صحيحة</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-red-500 text-2xl font-bold">
                                        <Frown className="w-10 h-10" />
                                        <span>للأسف، إجابة خاطئة</span>
                                    </div>
                                )}
                             </div>
                        )}

                        {question.explanation && (
                            <div className="flex justify-center mt-4">
                                <button 
                                    onClick={() => setShowExplanation(!showExplanation)}
                                    className="flex items-center gap-2 text-islamic-gold hover:underline font-bold"
                                >
                                    {showExplanation ? <EyeOff className="w-5 h-5"/> : <Eye className="w-5 h-5"/>}
                                    {showExplanation ? 'إخفاء الشرح' : 'عرض شرح السؤال'}
                                </button>
                            </div>
                        )}
                        
                        {showExplanation && (
                            <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200 text-center text-islamic-dark">
                                <p className="text-lg">{question.explanation}</p>
                            </div>
                        )}
                    </div>
                )}
             </div>
        </div>

        {/* Navigation */}
        <div className="flex-shrink-0 flex items-center justify-between mt-4 py-4 px-2 border-t border-gray-100 bg-islamic-light">
            <button 
                onClick={prevQuestion}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-gray-200 text-gray-700 font-bold disabled:opacity-30 hover:bg-gray-300 transition-colors shadow-sm"
            >
                <ChevronRight className="w-6 h-6" />
                السابق
            </button>

            {!isLastQuestion ? (
                <button 
                    onClick={nextQuestion}
                    className="flex items-center gap-2 px-8 py-3 rounded-full bg-islamic-gold text-white font-bold hover:bg-yellow-600 transition-all transform hover:scale-105 shadow-lg"
                >
                    التالي
                    <ChevronLeft className="w-6 h-6" />
                </button>
            ) : (
                <button 
                    onClick={() => setCurrentView('HOME')}
                    className="flex items-center gap-2 px-8 py-3 rounded-full bg-islamic-green text-white font-bold hover:bg-green-800 transition-all transform hover:scale-105 shadow-lg"
                >
                    إنهاء
                    <Check className="w-6 h-6" />
                </button>
            )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-islamic-dark font-sans relative selection:bg-islamic-gold selection:text-white overflow-hidden">
      <Background />
      
      {currentView === 'HOME' && renderHome()}
      {currentView === 'QUESTION_TYPE_SELECT' && renderQuestionTypeSelect()}
      {currentView === 'EDITOR' && renderEditor()}
      {currentView === 'FILE_SELECT_FOR_SAVE' && renderFileSelect('SAVE')}
      {currentView === 'FILE_SELECT_FOR_PLAY' && renderFileSelect('PLAY')}
      {currentView === 'FILE_DETAILS' && renderFileDetails()}
      {currentView === 'QUIZ' && renderQuiz()}
    </div>
  );
}

export default App;