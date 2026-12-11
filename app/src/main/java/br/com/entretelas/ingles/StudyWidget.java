package br.com.entretelas.ingles;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.time.LocalDate;

public final class StudyWidget extends AppWidgetProvider {
    static final String OPEN="br.com.entretelas.ingles.OPEN_WIDGET";
    private static final String PREF="widget-display";

    private static final String FLIP="br.com.entretelas.ingles.WIDGET_FLIP", NEXT="br.com.entretelas.ingles.WIDGET_NEXT";
    private static final int FLAGS=PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE;

    static synchronized void save(Context c,String data){
        if(data==null || data.length()>262144)return;
        android.content.SharedPreferences prefs=c.getSharedPreferences(PREF,Context.MODE_PRIVATE);
        if(data.equals(prefs.getString("snapshot","")))return;
        prefs.edit().putString("snapshot",data).apply();
        AppWidgetManager manager=AppWidgetManager.getInstance(c);
        draw(c,manager,manager.getAppWidgetIds(new ComponentName(c,StudyWidget.class)));
    }
    @Override public void onUpdate(Context c,AppWidgetManager manager,int[] ids){draw(c,manager,ids);}
    @Override public void onAppWidgetOptionsChanged(Context c,AppWidgetManager manager,int id,android.os.Bundle options){draw(c,manager,new int[]{id});}
    @Override public void onDeleted(Context c,int[] ids){
        android.content.SharedPreferences.Editor edit=c.getSharedPreferences(PREF,0).edit();
        for(int id:ids)edit.remove("day"+id).remove("offset"+id).remove("back"+id);
        edit.apply();
    }
    @Override public void onReceive(Context c,Intent intent){
        String action=intent.getAction();
        if(!FLIP.equals(action) && !NEXT.equals(action)){super.onReceive(c,intent);return;}
        int id=intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,AppWidgetManager.INVALID_APPWIDGET_ID);
        AppWidgetManager manager=AppWidgetManager.getInstance(c);
        if(id==AppWidgetManager.INVALID_APPWIDGET_ID || manager.getAppWidgetInfo(id)==null)return;
        android.content.SharedPreferences prefs=c.getSharedPreferences(PREF,0);
        long day=LocalDate.now().toEpochDay();
        JSONObject data=snapshot(prefs);
        JSONArray cards=data.optJSONArray("cards");
        if(cards==null || cards.length()==0)return;
        int offset=offset(prefs,id,day);
        JSONArray card=cards.optJSONArray(index(day,offset,cards.length()));
        if(card==null || !card.optString(0).equals(intent.getStringExtra("word"))){
            draw(c,manager,new int[]{id});return;
        }
        android.content.SharedPreferences.Editor edit=prefs.edit().putLong("day"+id,day);
        if(NEXT.equals(action))edit.putInt("offset"+id,(offset+1)%cards.length()).remove("back"+id);
        else{
            String word=card.optString(0);
            edit.putString("back"+id,prefs.getLong("day"+id,-1)==day && word.equals(prefs.getString("back"+id,""))?"":word);
        }
        edit.apply();draw(c,manager,new int[]{id});
    }
    private static int offset(android.content.SharedPreferences prefs,int id,long day){
        return prefs.getLong("day"+id,-1)==day?prefs.getInt("offset"+id,0):0;
    }
    private static int index(long day,int offset,int count){return (int)Math.floorMod(day+offset,(long)count);}
    private static JSONObject snapshot(android.content.SharedPreferences prefs){
        try{return new JSONObject(prefs.getString("snapshot","{}"));}
        catch(JSONException ex){return new JSONObject();}
    }
    private static PendingIntent action(Context c,int id,String action,String word){
        Intent broadcast=new Intent(c,StudyWidget.class).setAction(action)
            .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID,id).putExtra("word",word);
        return PendingIntent.getBroadcast(c,id,broadcast,FLAGS);
    }
    private static synchronized void draw(Context c,AppWidgetManager manager,int[] ids){
        if(ids.length==0)return;
        android.content.SharedPreferences prefs=c.getSharedPreferences(PREF,0);
        JSONObject data=snapshot(prefs);
        long day=LocalDate.now().toEpochDay();
        String label=data.optString("label","Minha nota"),body="Toque para configurar seu widget.";
        JSONArray lines=data.optJSONArray("lines"),cards=data.optJSONArray("cards");
        if(lines!=null && lines.length()>0)body=lines.optString(index(day,0,lines.length()),body);
        int crest=0,background=R.drawable.widget_surface,accent=0xffd4f29b,ink=0xff174b42;
        switch(data.optString("palette")){
            case "ocean":background=R.drawable.surface_ocean;accent=0xffbde2ff;ink=0xff203f69;break;
            case "plum":background=R.drawable.surface_plum;accent=0xffffd0ba;ink=0xff52304e;break;
        }
        switch(data.optString("house")){
            case "lion": crest=R.drawable.animal_lion;background=R.drawable.surface_lion;accent=0xfff9d68a;ink=0xff692838;break;
            case "snake": crest=R.drawable.animal_snake;background=R.drawable.surface_snake;accent=0xffc7e2ce;ink=0xff164c40;break;
            case "eagle": crest=R.drawable.animal_eagle;background=R.drawable.surface_eagle;accent=0xfff3ce98;ink=0xff203753;break;
            case "badger": crest=R.drawable.animal_badger;background=R.drawable.surface_badger;accent=0xffffe197;ink=0xff705317;break;
        }
        String mode=data.optString("displayMode","dark");
        boolean light=mode.equals("light") || (mode.equals("system") && !Main.systemDarkMode(c));
        int badgeSurface=background;
        if(light){background=R.drawable.widget_paper;accent=ink;}
        int textColor=light?0xff202e29:0xfffffaf0;
        for(int id:ids){
            RemoteViews view=new RemoteViews(c.getPackageName(),R.layout.study_widget);
            int height=manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,0);
            boolean compact=height>0 && height<110;
            JSONArray card=cards!=null && cards.length()>0?cards.optJSONArray(index(day,offset(prefs,id,day),cards.length())):null;
            String word=card==null?"":card.optString(0);
            boolean back=card!=null && prefs.getLong("day"+id,-1)==day && word.equals(prefs.getString("back"+id,""));
            view.setInt(R.id.widget_root,"setBackgroundResource",background);
            int pad=Math.round((compact?6:12)*c.getResources().getDisplayMetrics().density);
            view.setViewPadding(R.id.widget_root,pad,pad,pad,pad);
            view.setViewVisibility(R.id.widget_heading,compact && card!=null?android.view.View.GONE:android.view.View.VISIBLE);
            view.setViewVisibility(R.id.widget_crest,crest==0?android.view.View.GONE:android.view.View.VISIBLE);
            if(crest!=0){
                view.setImageViewResource(R.id.widget_crest,crest);
                if(light)view.setInt(R.id.widget_crest,"setBackgroundResource",badgeSurface);
            }
            view.setTextColor(R.id.widget_body,textColor);
            view.setTextColor(R.id.widget_next,textColor);
            view.setTextColor(R.id.widget_practice,textColor);
            view.setTextColor(R.id.widget_label,accent);
            String heading=card==null?label:card.optString(3,label);
            view.setTextViewText(R.id.widget_label,(crest!=0 && data.optBoolean("winter")?"❄  ":"")+heading);
            view.setTextViewText(R.id.widget_body,card==null?body:card.optString(back?2:1));
            view.setTextViewTextSize(R.id.widget_body,android.util.TypedValue.COMPLEX_UNIT_SP,card==null?18:compact?18:23);
            view.setInt(R.id.widget_body,"setMaxLines",compact && card!=null?1:card!=null?2:5);
            view.setViewVisibility(R.id.widget_controls,card==null?android.view.View.GONE:android.view.View.VISIBLE);
            Intent open=new Intent(c,Main.class).setAction(OPEN).putExtra("word",word)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent practice=PendingIntent.getActivity(c,id,open,FLAGS);
            if(card!=null){
                PendingIntent flip=action(c,id,FLIP,word);
                view.setOnClickPendingIntent(R.id.widget_root,flip);
                view.setOnClickPendingIntent(R.id.widget_flip,flip);
                view.setTextViewText(R.id.widget_flip,back?"Ver inglês":"Traduzir");
                view.setTextColor(R.id.widget_flip,accent);
                view.setOnClickPendingIntent(R.id.widget_practice,practice);
                view.setOnClickPendingIntent(R.id.widget_next,action(c,id,NEXT,word));
            }else view.setOnClickPendingIntent(R.id.widget_root,practice);
            manager.updateAppWidget(id,view);
        }
    }
}
