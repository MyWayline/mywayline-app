package com.mywayline.google_calendar_auth

import android.app.Activity
import androidx.activity.ComponentActivity
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope
import java.util.UUID

@InvokeArg
class AuthorizeArgs {
    lateinit var clientId: String
    var scopes: List<String> = emptyList()
}

@TauriPlugin
class GoogleCalendarAuthPlugin(private val activity: Activity) : Plugin(activity) {

    @Command
    fun authorize(invoke: Invoke) {
        val args = invoke.parseArgs(AuthorizeArgs::class.java)
        val requestedScopes = args.scopes.map { Scope(it) }

        val authorizationRequest = AuthorizationRequest.builder()
            .setRequestedScopes(requestedScopes)
            .requestOfflineAccess(args.clientId, true)
            .build()

        Identity.getAuthorizationClient(activity)
            .authorize(authorizationRequest)
            .addOnSuccessListener { result ->
                if (result.hasResolution()) {
                    val componentActivity = activity as ComponentActivity
                    val key = "google_calendar_auth_${UUID.randomUUID()}"

                    // Register directly on activityResultRegistry to avoid LifecycleOwner crash
                    var launcher: androidx.activity.result.ActivityResultLauncher<IntentSenderRequest>? = null
                    launcher = componentActivity.activityResultRegistry.register(
                        key,
                        ActivityResultContracts.StartIntentSenderForResult()
                    ) { activityResult ->
                        launcher?.unregister()
                        if (activityResult.resultCode == Activity.RESULT_OK && activityResult.data != null) {
                            try {
                                val authResult = Identity.getAuthorizationClient(activity)
                                    .getAuthorizationResultFromIntent(activityResult.data)
                                val ret = JSObject()
                                ret.put("serverAuthCode", authResult.serverAuthCode)
                                invoke.resolve(ret)
                            } catch (e: Exception) {
                                invoke.reject("Failed to parse auth result: ${e.message}")
                            }
                        } else {
                            invoke.reject("User cancelled or authorization failed")
                        }
                    }

                    val intentSenderRequest = IntentSenderRequest.Builder(
                        result.pendingIntent!!.intentSender
                    ).build()
                    launcher.launch(intentSenderRequest)
                } else {
                    val reply = JSObject()
                    reply.put("serverAuthCode", result.serverAuthCode)
                    invoke.resolve(reply)
                }
            }
            .addOnFailureListener { e ->
                invoke.reject("Authorization failed: ${e.message}")
            }
    }
}
