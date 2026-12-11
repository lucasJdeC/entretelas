package br.com.entretelas.ingles;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

public final class ReadingHistoryTest {
    private static File take(Path root,String name,String text)throws Exception{
        Path path=Files.createDirectories(root.resolve(name));
        if(text!=null)Files.write(path.resolve("passage.txt"),text.getBytes(StandardCharsets.UTF_8));
        return path.toFile();
    }
    public static void main(String[] args)throws Exception{
        Path root=Files.createTempDirectory("entretelas-reading-test");
        try{
            File first=take(root,"import-old/take-1","A quiet morning.");
            File middle=take(root,"take-2","A quiet morning.");
            File other=take(root,"take-3","Another day.");
            File last=take(root,"take-4","A quiet\nmorning. ");
            File missing=take(root,"take-5",null);
            ReadingHistory h=new ReadingHistory(new File[]{missing,last,other,middle,first});
            assert h.readings("A quiet morning.").equals(Arrays.asList(last,middle,first));
            assert h.readings("Another day.").equals(Arrays.asList(other));
            assert h.readings("New passage.").isEmpty();
            assert h.unknown.equals(Arrays.asList(missing));
            System.out.println("Agrupamento por trecho, ordem, cópia restaurada e texto indisponível verificados.");
        }finally{
            try(java.util.stream.Stream<Path> files=Files.walk(root)){
                files.sorted(java.util.Comparator.reverseOrder()).forEach(path->path.toFile().delete());
            }
        }
    }
}
