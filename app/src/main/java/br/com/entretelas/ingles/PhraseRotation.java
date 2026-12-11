package br.com.entretelas.ingles;

import android.app.job.JobParameters;
import android.app.job.JobService;

public final class PhraseRotation extends JobService {
    @Override public boolean onStartJob(JobParameters params){getSystemService(android.app.job.JobScheduler.class).cancel(params.getJobId());PhraseWidget.refresh(this);return false;}
    @Override public boolean onStopJob(JobParameters params){return false;}
}
