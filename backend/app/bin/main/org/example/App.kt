package org.example

import io.ktor.http.*
import io.ktor.serialization.kotlinx.json.*
import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.plugins.contentnegotiation.*
import io.ktor.server.plugins.cors.routing.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlinx.serialization.Serializable

@Serializable
data class Message(val text: String)

fun main() {
    val apiKey = System.getenv("OPENWEATHER_API_KEY")
        ?: error("Variável de ambiente OPENWEATHER_API_KEY não definida")

    val weatherService = WeatherService(apiKey)

    embeddedServer(Netty, port = 8081) {
        install(ContentNegotiation) {
            json()
        }
        install(CORS) {
            anyHost()
            allowHeader(HttpHeaders.ContentType)
        }
        routing {
            get("/api/hello") {
                call.respond(Message("Hello from Kotlin!"))
            }
            get("/api/clima") {
                val cidade = call.request.queryParameters["cidade"]
                    ?: return@get call.respond(
                        HttpStatusCode.BadRequest,
                        Message("Parâmetro 'cidade' é obrigatório")
                    )

                try {
                val clima = weatherService.fetchWeather(cidade)
                call.respond(clima)
                }
                catch (e: Exception) {
                    return@get call.respond(
                    HttpStatusCode.BadRequest,
                    Message("${e.message}")
                    )
                }
            }
        }
    }.start(wait = true)
}