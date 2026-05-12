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
import io.ktor.server.request.*
import kotlinx.serialization.Serializable

@Serializable
data class Message(val text: String)

@Serializable
data class CityRequest(val name: String)

fun main() {
    val apiKey = System.getenv("OPENWEATHER_API_KEY")
        ?: error("Variável de ambiente OPENWEATHER_API_KEY não definida")

    DatabaseFactory.init()

    val weatherService = WeatherService(apiKey)

    embeddedServer(Netty, port = 8081) {
        install(ContentNegotiation) {
            json()
        }
        install(CORS) {
            anyHost()
            allowHeader(HttpHeaders.ContentType)
            allowMethod(HttpMethod.Delete)
        }
        routing {
            get("/api/clima") {
                val cidade = call.request.queryParameters["cidade"]
                    ?: return@get call.respond(
                        HttpStatusCode.BadRequest,
                        Message("Parâmetro 'cidade' é obrigatório")
                    )

                try {
                    val clima = weatherService.fetchWeather(cidade)
                    call.respond(clima)
                } catch (e: Exception) {
                    return@get call.respond(
                        HttpStatusCode.BadRequest,
                        Message(e.message ?: "Erro desconhecido")
                    )
                }
            }
            

            get("/api/cidades") {
                call.respond(CityRepository.findAll())
            }

            post("/api/cidades") {
                val request = call.receive<CityRequest>()
                val city = CityRepository.save(request.name)
                call.respond(HttpStatusCode.Created, city)
            }

            delete("/api/cidades/{id}") {
                val id = call.parameters["id"]?.toIntOrNull()
                    ?: return@delete call.respond(
                        HttpStatusCode.BadRequest,
                        Message("ID inválido")
                    )
                val deleted = CityRepository.delete(id)
                
                if (deleted) {
                    call.respond(HttpStatusCode.NoContent)
                } else {
                    call.respond(HttpStatusCode.NotFound, Message("Cidade não encontrada"))
                }
            }
        }
    }.start(wait = true)
}