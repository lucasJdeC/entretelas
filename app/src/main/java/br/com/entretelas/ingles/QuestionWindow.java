package br.com.entretelas.ingles;

import android.content.Context;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.os.Build;
import android.os.Handler;
import android.view.*;
import android.webkit.*;
import android.widget.*;

/** A dismissible study window attached to the display by the foreground service. */
public final class QuestionWindow {
    private final Monitor service;
    private final Handler handler;
    private WindowManager windows;
    private LinearLayout panel;
    private WebView page;
    private LinearLayout toolbar;
    private LinearLayout emergencyOptions;
    private boolean ready;
    QuestionWindow(Monitor service,Handler handler){
        this.service=service;
        this.handler=handler;
        this.expire=service::dismissQuestion;
        this.loadTimeout=()->{if(!ready)service.windowFailed("A pergunta demorou para carregar.");};
    }
    void show(){
        int type=WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY;
        Context context=service;
        if(Build.VERSION.SDK_INT>=30){
            Display display=service.getSystemService(DisplayManager.class).getDisplay(Display.DEFAULT_DISPLAY);
            context=service.createDisplayContext(display).createWindowContext(type,null);
        }
        windows=context.getSystemService(WindowManager.class);
        panel=new LinearLayout(context);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setBackgroundColor(0xfff7f6ef);
        float density=context.getResources().getDisplayMetrics().density;
        int gutter=Math.round(18*density);
        toolbar=new LinearLayout(context);
        toolbar.setGravity(Gravity.CENTER_VERTICAL);
        toolbar.setPadding(gutter,0,gutter,0);
        toolbar.setBackgroundColor(0xff174b42);
        TextView brand=new TextView(context);
        brand.setText("EntreTelas");
        brand.setTextSize(19);
        brand.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        brand.setTextColor(0xffffffff);
        toolbar.addView(brand,new LinearLayout.LayoutParams(0,-2,1));
        Button close=new Button(context,null,android.R.attr.borderlessButtonStyle);
        close.setAllCaps(false);
        close.setText("Emergência");
        close.setTextColor(0xffffffff);
        close.setOnClickListener(v->showEmergencyOptions());
        toolbar.addView(close,-2,-2);
        panel.addView(toolbar,-1,-2);
        page=new WebView(context);
        panel.addView(page,new LinearLayout.LayoutParams(-1,0,1f));
        WindowManager.LayoutParams layout=new WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,WindowManager.LayoutParams.MATCH_PARENT,type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
            PixelFormat.OPAQUE);
        layout.gravity=Gravity.CENTER;
        layout.setTitle("EntreTelas · desafio de inglês");
        windows.addView(panel,layout);
        Main.loadStudy(page,new Controls());
        handler.postDelayed(loadTimeout,8000);
        handler.postDelayed(expire,120000);
    }
    private void showEmergencyOptions(){
        if(emergencyOptions!=null){hideEmergencyOptions();return;}
        Context context=panel.getContext();
        emergencyOptions=new LinearLayout(context);
        emergencyOptions.setOrientation(LinearLayout.VERTICAL);
        TextView title=new TextView(context);
        title.setText("Liberar o celular? A pergunta ficará pendente.");
        title.setTextColor(0xff20382f);
        title.setGravity(Gravity.CENTER);
        title.setAccessibilityHeading(true);
        emergencyOptions.addView(title,-1,-2);
        addEmergencyAction("Continuar pergunta",this::hideEmergencyOptions);
        addEmergencyAction("Liberar agora",service::dismissQuestion);
        addEmergencyAction("Pausar próximos desafios",service::stopSelf);
        panel.addView(emergencyOptions,1);
        page.setVisibility(View.GONE);
        title.announceForAccessibility(title.getText());
    }
    private void addEmergencyAction(String text,Runnable action){
        Button button=new Button(panel.getContext());
        button.setText(text);
        button.setAllCaps(false);
        button.setOnClickListener(v->action.run());
        emergencyOptions.addView(button,-1,-2);
    }
    private void hideEmergencyOptions(){
        panel.removeView(emergencyOptions);
        emergencyOptions=null;
        page.setVisibility(View.VISIBLE);
    }
    private final Runnable loadTimeout;
    private final Runnable expire;
    public final class Controls {
        @JavascriptInterface public void syncVocabularyReminder(boolean enabled,long latest){VocabularyReminder.update(service,enabled,latest);}
        @JavascriptInterface public void reminderSnapshot(long due,String fed,String studied,long cafe,long garden,long cabin){ReminderCenter.snapshot(service,due,fed,studied,cafe,garden,cabin);}
        @JavascriptInterface public boolean readingDue(){return Reading.due(service);}
        @JavascriptInterface public void readingLater(){Reading.later(service);}
        @JavascriptInterface public void openReading(boolean dark,String color){handler.post(()->{
            if(panel==null)return;
            try{
                service.startActivity(Reading.intent(service,dark,color).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK));
                service.dismissQuestion();
            }catch(RuntimeException ex){Toast.makeText(service,"Abra Leitura em voz alta no início do EntreTelas.",Toast.LENGTH_LONG).show();}
        });}
        @JavascriptInterface public void updateWidget(String json){StudyWidget.save(service,json);}
        @JavascriptInterface public boolean nativeHeader(){return true;}
        @JavascriptInterface public boolean systemDark(){return Main.systemDarkMode(service);}
        @JavascriptInterface public void tintHeader(String color){
            if(color!=null && color.matches("#[0-9a-fA-F]{6}"))
                handler.post(()->{if(toolbar!=null)toolbar.setBackgroundColor(android.graphics.Color.parseColor(color));});
        }
        @JavascriptInterface public boolean isChallenge(){return true;}
        @JavascriptInterface public boolean running(){return Monitor.running;}
        @JavascriptInterface public void ready(){handler.post(()->{
            if(panel!=null && panel.isAttachedToWindow()){
                ready=true;service.windowReady();
            }
        });}
        @JavascriptInterface public void done(){handler.post(()->{if(panel!=null)service.dismissQuestion();});}
        @JavascriptInterface public void pause(){handler.post(()->{if(panel!=null)service.stopSelf();});}
        // Used only to describe the presentation mode while rendering the shared study UI.
        @JavascriptInterface public boolean direct(){return true;}
        @JavascriptInterface public boolean overlay(){return true;}
    }
    void close(){
        handler.removeCallbacks(loadTimeout);handler.removeCallbacks(expire);
        if(panel!=null && panel.isAttachedToWindow())windows.removeViewImmediate(panel);
        if(page!=null){if(panel!=null)panel.removeView(page);page.removeJavascriptInterface("Phone");page.destroy();page=null;}
        panel=null;toolbar=null;
    }
}
