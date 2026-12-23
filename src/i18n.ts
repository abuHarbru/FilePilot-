const CODES=['ar','en','zh','hi','es','fr','bn','pt','ru','ur'];
const NAMES=['العربية','English','中文','हिन्दी','Español','Français','বাংলা','Português','Русский','اردو'];
// id|ar|en|zh|hi|es|fr|bn|pt|ru|ur
const T=`home|الرئيسية|Home|首页|होम|Inicio|Accueil|হোম|Início|Главная|ہوم
review|مراجعة الاقتراحات|Review|审核建议|समीक्षा|Revisar|Vérifier|পর্যালোচনা|Revisar|Проверка|جائزہ
history|سجل العمليات|History|历史记录|इतिहास|Historial|Historique|ইতিহাস|Histórico|История|تاریخ
welcome|مرحبًا بك في FilePilot|Welcome to FilePilot|欢迎使用 FilePilot|FilePilot में आपका स्वागत है|Te damos la bienvenida a FilePilot|Bienvenue dans FilePilot|FilePilot-এ স্বাগতম|Boas-vindas ao FilePilot|Добро пожаловать в FilePilot|FilePilot میں خوش آمدید
sub|اجعل ملفاتك أكثر ترتيبًا اليوم|Get your files in order today|今天就整理好文件|आज ही अपनी फ़ाइलें व्यवस्थित करें|Ordena tus archivos hoy|Rangez vos fichiers aujourd’hui|আজই ফাইল গুছিয়ে নিন|Organize seus arquivos hoje|Наведите порядок в файлах сегодня|آج ہی اپنی فائلیں ترتیب دیں
folder|تنظيم مجلد محدد|Organize a folder|整理文件夹|फ़ोल्डर व्यवस्थित करें|Organizar una carpeta|Organiser un dossier|ফোল্ডার গোছান|Organizar uma pasta|Упорядочить папку|فولڈر ترتیب دیں
safe|لن يتحرك أي ملف قبل موافقتك|No file moves without your approval|未经同意不会移动文件|आपकी अनुमति के बिना कोई फ़ाइल नहीं हटेगी|Nada se mueve sin tu aprobación|Rien ne bouge sans votre accord|অনুমতি ছাড়া কোনো ফাইল সরবে না|Nada é movido sem sua aprovação|Без вашего согласия файлы не перемещаются|آپ کی اجازت کے بغیر کوئی فائل منتقل نہیں ہوگی
content|قراءة المحتوى محليًا لاكتشاف المكررات|Read content locally to find duplicates|本地读取内容以查找重复项|डुप्लिकेट खोजने के लिए सामग्री स्थानीय रूप से पढ़ें|Leer contenido localmente para hallar duplicados|Lire le contenu localement pour trouver les doublons|ডুপ্লিকেট খুঁজতে ডিভাইসেই বিষয়বস্তু পড়ুন|Ler o conteúdo localmente para achar duplicados|Читать содержимое локально для поиска дубликатов|نقول ڈھونڈنے کے لیے مواد مقامی طور پر پڑھیں
choose|اختيار مجلد|Choose folder|选择文件夹|फ़ोल्डर चुनें|Elegir carpeta|Choisir un dossier|ফোল্ডার বাছুন|Escolher pasta|Выбрать папку|فولڈر چنیں
demo|تجربة بملفات تجريبية|Try sample files|试用示例文件|नमूना फ़ाइलें आज़माएँ|Probar con ejemplos|Essayer des exemples|নমুনা ফাইল দিয়ে দেখুন|Testar com exemplos|Попробовать на примерах|نمونہ فائلیں آزمائیں
ops|العمليات|Operations|操作|कार्रवाइयाँ|Operaciones|Opérations|কার্যক্রম|Operações|Операции|کارروائیاں
organized|ملفات منظمة|Organized files|已整理文件|व्यवस्थित फ़ाइलें|Archivos ordenados|Fichiers rangés|গোছানো ফাইল|Arquivos organizados|Упорядочено файлов|ترتیب شدہ فائلیں
last|آخر عملية|Last run|上次操作|पिछली कार्रवाई|Última operación|Dernière opération|শেষ কার্যক্রম|Última operação|Последняя операция|آخری کارروائی
none|لا يوجد|None|无|कोई नहीं|Ninguna|Aucune|নেই|Nenhuma|Нет|کوئی نہیں
working|جارٍ العمل…|Working…|处理中…|काम जारी…|Procesando…|En cours…|কাজ চলছে…|Processando…|Выполняется…|کام جاری…
analyzing|جارٍ التحليل|Analyzing|分析中|विश्लेषण|Analizando|Analyse|বিশ্লেষণ চলছে|Analisando|Анализ|تجزیہ جاری
cancel|إلغاء الفحص|Cancel scan|取消扫描|स्कैन रद्द करें|Cancelar análisis|Annuler l’analyse|স্ক্যান বাতিল|Cancelar análise|Отменить|اسکین منسوخ کریں
moved|نُقل|Moved|已移动|स्थानांतरित|Movidos|Déplacés|সরানো হয়েছে|Movidos|Перемещено|منتقل
failed|فشل|Failed|失败|विफल|Fallidos|Échecs|ব্যর্থ|Falhas|Ошибки|ناکام
noplan|لا توجد اقتراحات. اختر مجلدًا فيه ملفات.|No suggestions. Choose a folder with files.|暂无建议，请选择含文件的文件夹。|कोई सुझाव नहीं। फ़ाइलों वाला फ़ोल्डर चुनें।|Sin sugerencias. Elige una carpeta con archivos.|Aucune suggestion. Choisissez un dossier avec des fichiers.|কোনো পরামর্শ নেই। ফাইলসহ ফোল্ডার বাছুন।|Sem sugestões. Escolha uma pasta com arquivos.|Нет предложений. Выберите папку с файлами.|کوئی تجویز نہیں۔ فائلوں والا فولڈر چنیں۔
acceptAll|قبول الكل|Accept all|全部接受|सभी स्वीकारें|Aceptar todo|Tout accepter|সব গ্রহণ|Aceitar tudo|Принять все|سب قبول کریں
rejectAll|رفض الكل|Reject all|全部拒绝|सभी अस्वीकारें|Rechazar todo|Tout refuser|সব বাতিল|Rejeitar tudo|Отклонить все|سب مسترد کریں
next|مراجعة التنفيذ|Continue|继续|आगे बढ़ें|Continuar|Continuer|এগিয়ে যান|Continuar|Далее|آگے بڑھیں
file|الملف|File|文件|फ़ाइल|Archivo|Fichier|ফাইল|Arquivo|Файл|فائل
dest|المجلد المقترح|Destination|目标文件夹|गंतव्य|Destino|Destination|গন্তব্য|Destino|Назначение|منزل
reason|السبب|Reason|原因|कारण|Motivo|Raison|কারণ|Motivo|Причина|وجہ
conf|الثقة|Confidence|置信度|विश्वास|Confianza|Confiance|আস্থা|Confiança|Уверенность|اعتماد
size|الحجم|Size|大小|आकार|Tamaño|Taille|আকার|Tamanho|Размер|حجم
date|آخر تعديل|Modified|修改日期|संशोधित|Modificado|Modifié|পরিবর্তিত|Modificado|Изменён|ترمیم
confirm|تأكيد التنظيم|Confirm|确认整理|पुष्टि करें|Confirmar|Confirmer|নিশ্চিত করুন|Confirmar|Подтверждение|تصدیق
stay|تبقى في مكانها|Stay in place|保持原位|यथास्थान|Sin mover|Inchangés|আগের জায়গায়|Sem mover|Останутся на месте|اپنی جگہ
folders|المجلدات داخل FilePilot|Folders inside FilePilot|FilePilot 内的文件夹|FilePilot के अंदर फ़ोल्डर|Carpetas en FilePilot|Dossiers dans FilePilot|FilePilot-এর ভেতরের ফোল্ডার|Pastas em FilePilot|Папки внутри FilePilot|FilePilot کے اندر فولڈر
warn|ستتغير مسارات الملفات. يمكنك التراجع من السجل.|File paths will change. You can undo from History.|文件路径将改变，可在历史记录中撤销。|फ़ाइल पथ बदलेंगे। इतिहास से पूर्ववत कर सकते हैं।|Las rutas cambiarán. Puedes deshacer desde el historial.|Les chemins changeront. Annulation possible via l’historique.|ফাইলের পথ বদলাবে। ইতিহাস থেকে ফেরানো যাবে।|Os caminhos mudarão. É possível desfazer no histórico.|Пути изменятся. Отмена доступна в истории.|فائل کے راستے بدلیں گے۔ تاریخ سے واپس کر سکتے ہیں۔
run|تنفيذ التنظيم|Organize now|开始整理|अभी व्यवस्थित करें|Organizar|Organiser|এখনই গোছান|Organizar|Упорядочить|ابھی ترتیب دیں
back|العودة للمراجعة|Back|返回|वापस|Volver|Retour|ফিরে যান|Voltar|Назад|واپس
empty|لا توجد عمليات بعد|No operations yet|暂无操作|अभी कोई कार्रवाई नहीं|Aún no hay operaciones|Aucune opération|এখনো কোনো কার্যক্রম নেই|Nenhuma operação ainda|Операций пока нет|ابھی کوئی کارروائی نہیں
details|التفاصيل|Details|详情|विवरण|Detalles|Détails|বিস্তারিত|Detalhes|Подробности|تفصیلات
undo|تراجع|Undo|撤销|पूर्ववत करें|Deshacer|Annuler|ফিরিয়ে নিন|Desfazer|Отменить|واپس کریں
open|فتح المجلد|Open folder|打开文件夹|फ़ोल्डर खोलें|Abrir carpeta|Ouvrir le dossier|ফোল্ডার খুলুন|Abrir pasta|Открыть папку|فولڈر کھولیں
pending|غير مكتمل|Incomplete|未完成|अधूरा|Incompleto|Incomplet|অসম্পূর্ণ|Incompleto|Не завершено|نامکمل
undone|تم التراجع|Undone|已撤销|पूर्ववत किया|Deshecho|Annulé|ফেরানো হয়েছে|Desfeito|Отменено|واپس ہو گیا
kw|كلمة مفتاحية في الاسم|Keyword in name|名称关键词|नाम में कीवर्ड|Palabra clave|Mot-clé dans le nom|নামে কীওয়ার্ড|Palavra-chave|Ключевое слово|نام میں کلیدی لفظ
ext|امتداد الملف|File extension|文件扩展名|फ़ाइल एक्सटेंशन|Extensión|Extension|ফাইল এক্সটেনশন|Extensão|Расширение|فائل ایکسٹینشن
dup|نسخة مطابقة|Duplicate|重复文件|डुप्लिकेट|Duplicado|Doublon|ডুপ্লিকেট|Duplicado|Дубликат|نقل
unk|نوع غير معروف|Unknown type|未知类型|अज्ञात प्रकार|Tipo desconocido|Type inconnu|অজানা ধরন|Tipo desconhecido|Неизвестный тип|نامعلوم قسم
will|ستُنقل|To move|将移动|स्थानांतरित होंगी|Se moverán|À déplacer|সরানো হবে|Serão movidos|Будет перемещено|منتقل ہوں گی`;
export const LANGS=CODES.map((c,i)=>[c,NAMES[i]]);
const rows=T.split('\n').map(l=>l.split('|').slice(1));
const read=()=>{try{return localStorage.getItem('lang');}catch{return null;}};
export let lang=CODES.includes(read()??'')?read()!:'ar';
export function setLang(l:string){
  lang=l; try{localStorage.setItem('lang',l);}catch{}
  document.documentElement.lang=l; document.documentElement.dir=l==='ar'||l==='ur'?'rtl':'ltr';
}
setLang(lang);
/** Keys are the Arabic text; unknown text (e.g. a system error) is shown as is. */
export const t=(ar:string)=>rows.find(r=>r[0]===ar)?.[CODES.indexOf(lang)]??ar;
export const why=(r:string)=>r.startsWith('امتداد')?`${t('امتداد الملف')} ${r.split(' ').pop()}`:r.startsWith('نسخة مطابقة من ')?`${t('نسخة مطابقة')}: ${r.slice(16)}`:t(r);
