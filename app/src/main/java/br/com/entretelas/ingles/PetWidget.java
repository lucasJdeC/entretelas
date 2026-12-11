package br.com.entretelas.ingles;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public final class PetWidget extends AppWidgetProvider {
    static final String OPEN = "br.com.entretelas.ingles.OPEN_PET";

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("pet-display", Context.MODE_PRIVATE);
    }

    static synchronized void save(Context context, String name, boolean resting, String wear) {
        if (name == null || name.length() > 38) return;
        SharedPreferences state = prefs(context);
        if (name.equals(state.getString("name", null)) && resting == state.getBoolean("rest", false)
                && wear.equals(state.getString("wear", ""))) return;
        state.edit().putString("name", name).putBoolean("rest", resting).putString("wear",wear).apply();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        draw(context, manager, manager.getAppWidgetIds(new ComponentName(context, PetWidget.class)));
    }

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        draw(context, manager, ids);
    }

    private static synchronized void draw(Context context, AppWidgetManager manager, int[] ids) {
        if (ids.length == 0) return;
        SharedPreferences state = prefs(context);
        String name = state.getString("name", "");
        boolean resting = state.getBoolean("rest", false);
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.pet_widget);
        int pose = R.drawable.pet_awake;
        switch(state.getString("wear","")){
            case "scarf": pose=R.drawable.pet_scarf; break;
            case "collar": pose=R.drawable.pet_collar; break;
            case "knit": pose=R.drawable.pet_knit; break;
            case "santa": pose=R.drawable.pet_santa; break;
            case "mage": pose=R.drawable.pet_mage; break;
            case "crown": pose=R.drawable.pet_crown; break;
        }
        views.setImageViewResource(R.id.pet_picture, resting ? R.drawable.pet_sleep : pose);
        views.setTextViewText(R.id.pet_label, name.isEmpty() ? "Conhecer pet" : name);
        views.setContentDescription(R.id.pet_picture, name.isEmpty() ? "Conhecer o Shih Tzu" :
            name + (resting ? " descansando" : " acordado"));
        Intent open = new Intent(context, Main.class).setAction(OPEN);
        views.setOnClickPendingIntent(R.id.pet_root, PendingIntent.getActivity(context, 0, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        manager.updateAppWidget(ids, views);
    }
}
