package app.kc.save

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.DocumentsContract
import android.util.Base64
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.concurrent.thread

private const val REQUEST = 7301

/**
 * Opens Android's own "Save to" screen and writes the file where the person chose to put it.
 * expo-intent-launcher can open the same screen, but it gives back a shortened text instead of the chosen place,
 * so nothing could be written there and an empty file was left behind.
 */
class KcSaveModule : Module() {
  private var waiting: Promise? = null
  private var content: String? = null

  override fun definition() = ModuleDefinition {
    Name("KcSave")

    /* answers true when the file is completely written, false when the person closed the screen */
    AsyncFunction("save") { name: String, mime: String, base64: String, promise: Promise ->
      if (waiting != null) throw CodedException("Another file is still being saved.")
      val intent = Intent(Intent.ACTION_CREATE_DOCUMENT)
        .addCategory(Intent.CATEGORY_OPENABLE)
        .setType(mime)
        .putExtra(Intent.EXTRA_TITLE, name)
      appContext.throwingActivity.startActivityForResult(intent, REQUEST)
      waiting = promise
      content = base64
    }

    OnActivityResult { _, result ->
      if (result.requestCode != REQUEST) return@OnActivityResult
      val promise = waiting
      val base64 = content
      waiting = null
      content = null
      val place = result.data?.data
      if (promise == null || base64 == null) return@OnActivityResult
      if (result.resultCode != Activity.RESULT_OK || place == null) {
        promise.resolve(false)
        return@OnActivityResult
      }
      thread { write(place, base64, promise) }
    }
  }

  private fun write(place: Uri, base64: String, promise: Promise) {
    val resolver = (appContext.reactContext ?: return promise.reject(Exceptions.ReactContextLost())).contentResolver
    try {
      val bytes = Base64.decode(base64, Base64.DEFAULT)
      (resolver.openOutputStream(place, "w") ?: throw CodedException("The phone can't write there.")).use { it.write(bytes) }
      promise.resolve(true)
    } catch (e: Throwable) {
      /* don't leave an empty or half file behind */
      try { DocumentsContract.deleteDocument(resolver, place) } catch (_: Throwable) {}
      promise.reject(CodedException("The file couldn't be saved there. Try another folder.", e))
    }
  }
}
