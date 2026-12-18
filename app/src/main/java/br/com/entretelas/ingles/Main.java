package br.com.entretelas.ingles;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;

public class Main extends Activity {
    public static final class PhraseEntry extends Main {}
    static int visible;
    private WebView web;
    private final StudyFiles studyFiles=new StudyFiles(this);
    private boolean challenge(){return this instanceof Challenge;}
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        if(challenge() && !Monitor.running){finish();return;}
        if(!challenge())SeasonalIcon.sync(this);
        Monitor.channels(this);
        Window w=getWindow();
        w.setStatusBarColor(0xfff7f6ef);w.setNavigationBarColor(0xfff7f6ef);
        w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        web=new WebView(this);
        android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
        frame.addView(web);
        if(Build.VERSION.SDK_INT>=35){
            frame.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets b=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(b.left,b.top,b.right,b.bottom);return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        loadStudy(web,new Device());
        if(challenge())getSystemService(NotificationManager.class).cancel(2);
    }
    static void loadStudy(WebView web,Object bridge){
        WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setAllowContentAccess(false);s.setAllowFileAccess(false);s.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                Uri u=r.getUrl();String path=u.getPath();
                if("https".equals(u.getScheme()) && "appassets.androidplatform.net".equals(u.getHost()) && path!=null && path.matches("/(index\\.html|style\\.css|book_(original|december)\\.png|(crest|animal)_(lion|snake|eagle|badger)\\.png|lake\\.js|lake_rig\\.png|(tower_(scene|postal)|lake_(approach|dock|landed))\\.jpg|(aurora|roost)\\.jpg|hippo_(stand|bow|fly)\\.png|(space|thumb)_(room|cafe|garden|loft|cabin|modern_sand|modern_sage|modern_blue)\\.jpg|interior\\.js|space_(mug|bed|bone|pillow|flowers|reading|board|pastry|chalk)\\.svg|wardrobe_(scarf|collar|knit|santa|mage|crown|medal|none|pillow)\\.png|space_(lamp|sign|plant|dog|dog_paw|dog_sleep|piece[0-9]{1,2}|scarf|collar|knit|santa|mage|crown|left|right|back|ball|tilt|nap|yawn|dog_play|desk_oak|desk_studio)\\.png|space\\.js|winter_castle\\.png|(shields|house)_(lion|snake|eagle|badger)\\.svg|(winter|castle)\\.svg|backup\\.js|learning\\.js|app\\.js|deck\\.js|engine\\.js|rewards\\.js|workbook\\.js|study\\.js)")){
                    try{return new WebResourceResponse(path.endsWith(".jpg")?"image/jpeg":path.endsWith(".png")?"image/png":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".js")?"text/javascript":path.endsWith(".css")?"text/css":"text/html","UTF-8",web.getContext().getAssets().open(path.substring(1)));}catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        web.addJavascriptInterface(bridge,"Phone");
        web.loadUrl("https://appassets.androidplatform.net/index.html");
    }
    static boolean systemDarkMode(Context context){
        int mask=android.content.res.Configuration.UI_MODE_NIGHT_MASK;
        return (context.getResources().getConfiguration().uiMode & mask)==android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }
    private void note(String msg){Toast.makeText(this,msg,Toast.LENGTH_LONG).show();}
    public class Device {
        @JavascriptInterface public void leaveWidget(){if(Main.this instanceof PhraseEntry)runOnUiThread(()->{startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME));finish();});}
        @JavascriptInterface public void applySystemTheme(boolean dark){runOnUiThread(()->{
            if(isFinishing() || isDestroyed())return;
            int paper=dark?0xff192022:0xfff6f5ee;
            Window window=getWindow();
            window.setStatusBarColor(paper);
            window.setNavigationBarColor(paper);
            window.getDecorView().setBackgroundColor(paper);
            int mask=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            int flags=window.getDecorView().getSystemUiVisibility();
            window.getDecorView().setSystemUiVisibility(dark?flags & ~mask:flags | mask);
        });}
        @JavascriptInterface public boolean readingDue(){return Reading.due(Main.this);}
        @JavascriptInterface public void readingLater(){Reading.later(Main.this);}
        @JavascriptInterface public void openReading(boolean dark,String color){runOnUiThread(()->{
            startActivity(Reading.intent(Main.this,dark,color));
            if(challenge())finish();
        });}
        @JavascriptInterface public String reminderOptions(){return ReminderCenter.options(Main.this);}
        @JavascriptInterface public String reminderTarget(){return ReminderCenter.destination(getIntent());}
        @JavascriptInterface public void setReminder(String key,int value){ReminderCenter.change(Main.this,key,value);}
        @JavascriptInterface public void notificationSettings(){runOnUiThread(()->startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName())));}
        @JavascriptInterface public void reminderSnapshot(long due,String fed,String studied,long cafe,long garden,long cabin){
            ReminderCenter.snapshot(Main.this,due,fed,studied,cafe,garden,cabin);
        }
        @JavascriptInterface public boolean openVocabularyList(){return VocabularyReminder.OPEN.equals(getIntent().getAction());}
        @JavascriptInterface public void syncVocabularyReminder(boolean enabled,long latest){VocabularyReminder.update(Main.this,enabled,latest);}
        @JavascriptInterface public void requestVocabularyNotifications(){runOnUiThread(()->{
            if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},21);
        });}
        @JavascriptInterface public void copyStudyText(String value){
            if(value==null || isChallenge())return;
            runOnUiThread(()->getSystemService(android.content.ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Palavras consultadas",value)));
        }
        @JavascriptInterface public void updateWidget(String json){StudyWidget.save(Main.this,json);}
        @JavascriptInterface public String widgetWord(){return getIntent().getStringExtra("word");}
        @JavascriptInterface public boolean fromWidget(){return StudyWidget.OPEN.equals(getIntent().getAction());}
        @JavascriptInterface public void studyFile(String action,String json){
            if(!challenge())runOnUiThread(()->studyFiles.choose(action,json));
        }
        @JavascriptInterface public String phraseSamples(){return PhraseWidget.samples().toString();}
        @JavascriptInterface public void updatePhraseWidget(String json){PhraseWidget.save(Main.this,json);}
        @JavascriptInterface public String widgetSelection(){
            return Main.this instanceof PhraseEntry ? getIntent().getStringExtra("selection") : null;
        }
        @JavascriptInterface public String openedPhrase(){return PhraseWidget.OPEN.equals(getIntent().getAction())?PhraseWidget.visible(Main.this):"";}
        @JavascriptInterface public void pinPhrase(){pin(PhraseWidget.class);}
        @JavascriptInterface public String testPhraseRotation(){return PhraseWidget.testRotation(Main.this);}
        @JavascriptInterface public void pinPet(){pin(PetWidget.class);}
        @JavascriptInterface public boolean fromPet(){return PetWidget.OPEN.equals(getIntent().getAction());}
        @JavascriptInterface public void updatePet(String name,boolean resting,String wear){PetWidget.save(Main.this,name,resting,wear);}
        @JavascriptInterface public void pinWidget(){pin(StudyWidget.class);}
        private void pin(Class<?> provider){runOnUiThread(()->{
            android.appwidget.AppWidgetManager manager=android.appwidget.AppWidgetManager.getInstance(Main.this);
            ComponentName widget=new ComponentName(Main.this,provider);
            if(!manager.isRequestPinAppWidgetSupported() || !manager.requestPinAppWidget(widget,null,null))
                note("Na tela inicial do celular, segure um espaço vazio e escolha Widgets → EntreTelas.");
        });}
        @JavascriptInterface public boolean systemDark(){return systemDarkMode(Main.this);}
        @JavascriptInterface public boolean isChallenge(){return challenge();}
        @JavascriptInterface public boolean running(){return Monitor.running;}
        @JavascriptInterface public void ready(){
            if(challenge())Monitor.prefs(Main.this).edit().putInt("unconfirmed",0).apply();
        }
        @JavascriptInterface public long lastSeen(){return Monitor.prefs(Main.this).getLong("unlockSeen",0);}
        @JavascriptInterface public String diagnostic(){return Monitor.prefs(Main.this).getString("diagnostic","Aguardando desbloqueio.");}
        @JavascriptInterface public void testNext(){
            if(!Monitor.running || !direct() || !overlay())return;
            Monitor.prefs(Main.this).edit().putLong("testUntil",SystemClock.elapsedRealtime()+120000)
                .putString("diagnostic","Teste preparado. Bloqueie e desbloqueie o celular em até dois minutos.").apply();
        }
        @JavascriptInterface public boolean recovered(){return Monitor.prefs(Main.this).getBoolean("recovered",false);}
        @JavascriptInterface public boolean direct(){return Monitor.prefs(Main.this).getBoolean("direct",false);}
        @JavascriptInterface public int interval(){return Monitor.prefs(Main.this).getInt("interval",30);}
        @JavascriptInterface public void config(boolean direct,int minutes){runOnUiThread(()->{
            Monitor.prefs(Main.this).edit().putInt("interval",Math.max(0,Math.min(240,minutes))).putBoolean("direct",direct).putInt("unconfirmed",0).putBoolean("recovered",false).apply();
            if(direct && !Settings.canDrawOverlays(Main.this)){
                try{startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));}catch(ActivityNotFoundException e){note("Abra as configurações de sobreposição do Android.");}
            }
        });}
        @JavascriptInterface public boolean overlay(){return Settings.canDrawOverlays(Main.this);}
        @JavascriptInterface public void activate(){runOnUiThread(()->{
            if(challenge())return;
            if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
                requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},4);return;
            }
            if(!Monitor.allowed(Main.this,Monitor.CHANNEL)||!Monitor.allowed(Main.this,Monitor.INVITE)){
                note("Ative os dois canais de notificação e toque em Ativar novamente.");
                startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()));return;
            }
            startForegroundService(new Intent(Main.this,Monitor.class));
        });}
        @JavascriptInterface public void pause(){runOnUiThread(()->{stopService(new Intent(Main.this,Monitor.class));if(challenge())finish();});}
        @JavascriptInterface public void emergency(){runOnUiThread(()->{
            if(!challenge() || isFinishing() || isDestroyed())return;
            new AlertDialog.Builder(Main.this)
                .setTitle("Liberar o celular?")
                .setMessage("A pergunta ficará pendente para o próximo desafio.")
                .setNegativeButton("Continuar pergunta",null)
                .setPositiveButton("Liberar agora",(d,w)->finish())
                .setNeutralButton("Pausar desafios",(d,w)->pause()).show();
        });}
        @JavascriptInterface public void done(){runOnUiThread(()->{if(challenge())finish();});}
    }
    void previewStudyCopy(String json){
        if(!isFinishing()&&!isDestroyed()&&web!=null)web.evaluateJavascript("receiveStudyFile("+org.json.JSONObject.quote(json)+")",null);
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request>=StudyFiles.EXPORT&&request<=StudyFiles.AUDIO_IMPORT)
            studyFiles.result(request,result==RESULT_OK&&data!=null?data.getData():null);
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==21){web.evaluateJavascript("if(page==='reminders')render()",null);if(results.length==0 || results[0]!=PackageManager.PERMISSION_GRANTED)note("Permita notificações nos ajustes do Android para receber os lembretes.");return;}
        if(code==4 && results.length>0 && results[0]==PackageManager.PERMISSION_GRANTED)new Device().activate();
        else note("O modo precisa das notificações. A prática livre continua disponível.");
    }
    @Override protected void onStart(){super.onStart();visible++;}
    @Override protected void onStop(){visible--;super.onStop();}
    @Override public void onBackPressed(){if(challenge()||web==null){super.onBackPressed();return;}web.evaluateJavascript("window.goHome && goHome()",v->{if(!"true".equals(v))finish();});}
    @Override protected void onDestroy(){if(web!=null){web.removeJavascriptInterface("Phone");web.destroy();}super.onDestroy();}
}
