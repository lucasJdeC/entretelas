package br.com.entretelas.ingles;
public final class Challenge extends Main {
    @Override protected void onStop() {
        super.onStop();
        // The next eligible unlock resumes the saved exercise. Never pull focus back from Home.
        if (!isChangingConfigurations()) finish();
    }
}
