package expo.modules.simpleisytdlp

import android.net.Uri
import android.os.Build
import android.os.Environment
import dev.ffmpegkit_maintained.ytdlp.DownloadProgressCallback
import dev.ffmpegkit_maintained.ytdlp.YtDlp
import dev.ffmpegkit_maintained.ytdlp.YtDlpRequest
import dev.ffmpegkit_maintained.ytdlp.YtDlpResponse
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID
import java.util.concurrent.Future
import kotlin.concurrent.thread
import kotlin.math.roundToInt

private val youtubeVideoIdPattern = Regex("^[A-Za-z0-9_-]{11}$")

class SimpleIsYtDlpModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SimpleIsYtDlp")
    Events("onDownloadProgress")

    AsyncFunction("downloadAsync") { url: String, requestId: String, promise: Promise ->
      val parsedUrl = Uri.parse(url)
      val videoId = parsedUrl.getQueryParameter("v")
      val validUrl = parsedUrl.scheme == "https" &&
        parsedUrl.host?.lowercase() == "www.youtube.com" &&
        parsedUrl.path == "/watch" &&
        videoId != null && youtubeVideoIdPattern.matches(videoId)

      if (!validUrl) {
        promise.reject("ERR_INVALID_YOUTUBE_URL", "Cole um link válido de vídeo do YouTube.", null)
        return@AsyncFunction
      }

      if (!Build.SUPPORTED_64_BIT_ABIS.contains("arm64-v8a")) {
        promise.reject(
          "ERR_YTDLP_UNSUPPORTED_ABI",
          "O download integrado requer um aparelho Android 64 bits (arm64). Você ainda pode importar um arquivo local.",
          null,
        )
        return@AsyncFunction
      }

      val context = appContext.reactContext?.applicationContext
      if (context == null) {
        promise.reject("ERR_YTDLP_CONTEXT", "Não consegui acessar o armazenamento do aparelho.", null)
        return@AsyncFunction
      }

      try {
        YtDlp.init(context)
        val storageRoot = context.getExternalFilesDir(Environment.DIRECTORY_MOVIES)
          ?: File(context.filesDir, "Movies")
        val outputDirectory = File(storageRoot, "SimpleIs/${UUID.randomUUID()}")
        if (!outputDirectory.mkdirs() && !outputDirectory.isDirectory) {
          throw IllegalStateException("Não consegui preparar o armazenamento local.")
        }

        val outputTemplate = File(outputDirectory, "%(id)s.%(ext)s").absolutePath
        val request = YtDlpRequest(url)
          .setOutputTemplate(outputTemplate)
          .addOption("--no-playlist")
          .addOption("-f", "best[ext=mp4][height<=720]")
        val future: Future<YtDlpResponse> = YtDlp.executeAsync(
          request,
          object : DownloadProgressCallback {
            override fun onProgressUpdate(progress: Float, etaInSeconds: Long, line: String) {
              val normalizedProgress = if (progress.isFinite()) {
                progress.roundToInt().coerceIn(0, 100)
              } else {
                0
              }
              sendEvent(
                "onDownloadProgress",
                mapOf(
                  "requestId" to requestId,
                  "progress" to normalizedProgress,
                  "etaSeconds" to etaInSeconds.coerceAtLeast(0L),
                ),
              )
            }
          },
        )

        thread(name = "simple-is-ytdlp-download") {
          try {
            val response = future.get()
            val outputFile = outputDirectory.listFiles()
              ?.firstOrNull { it.isFile && it.extension.equals("mp4", ignoreCase = true) && it.length() > 0 }

            if (!response.isSuccess || outputFile == null) {
              outputDirectory.deleteRecursively()
              promise.reject(
                "ERR_YTDLP_UNAVAILABLE",
                "Não consegui obter um MP4 compatível. O vídeo precisa estar público e ser conteúdo que você tem autorização para baixar.",
                null,
              )
              return@thread
            }

            promise.resolve(
              mapOf(
                "uri" to Uri.fromFile(outputFile).toString(),
                "fileName" to outputFile.name,
                "videoId" to videoId,
              ),
            )
          } catch (interrupted: InterruptedException) {
            Thread.currentThread().interrupt()
            outputDirectory.deleteRecursively()
            promise.reject("ERR_YTDLP_INTERRUPTED", "O download foi interrompido.", interrupted)
          } catch (error: Exception) {
            outputDirectory.deleteRecursively()
            promise.reject(
              "ERR_YTDLP_DOWNLOAD",
              "Não consegui baixar este vídeo. Ele pode estar restrito, indisponível ou incompatível.",
              error,
            )
          }
        }
      } catch (error: Exception) {
        promise.reject("ERR_YTDLP_INIT", "Não consegui iniciar o downloader no aparelho.", error)
      }
    }
  }
}
