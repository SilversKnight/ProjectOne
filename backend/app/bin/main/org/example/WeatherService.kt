package org.example

import io.ktor.client.*
import io.ktor.client.call.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.client.request.*
import io.ktor.serialization.kotlinx.json.*
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

// Resposta frontend
@Serializable
data class ClimaData(
  val cidade: String,
  val temperatura: Double,
  val sensacaoTermica: Double,
  val humidade: Int,
  val descricao: String,
  val velocidadeVento: Double
)


//Mapear retorno da API
@Serializable
private data class WeatherApiResponse(
  val name: String,
  val main: Main,
  val weather: List<Weather>,
  val wind: Wind
)

@Serializable
private data class Main(
  val temp: Double,
  @SerialName("feels_like") val feelsLike: Double,
  val humidity: Int
)

@Serializable
private data class Weather(
  val description: String
)

@Serializable
private data class Wind(
  val speed: Double
)

class WeatherService(private val apiKey: String) {

    private val client = HttpClient(CIO) {
        install(ContentNegotiation) {
          json(Json { ignoreUnknownKeys = true})
        }
    }

    suspend fun fetchWeather(city: String): ClimaData {
      val response: WeatherApiResponse = client.get(
        "https://api.openweathermap.org/data/2.5/weather"
      ) {
        parameter("q", city)
        parameter("appid", apiKey)
        parameter("units", "metric")
        parameter("lang", "pt_br")
      }.body()

    return ClimaData(
      cidade = response.name,
      temperatura = response.main.temp,
      sensacaoTermica = response.main.feelsLike,
      humidade = response.main.humidity,
      descricao = response.weather.first().description,
      velocidadeVento = response.wind.speed
    )
  }
}