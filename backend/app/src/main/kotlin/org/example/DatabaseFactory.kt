package org.example

import org.jetbrains.exposed.sql.Database
import org.jetbrains.exposed.sql.SchemaUtils
import org.jetbrains.exposed.sql.Table
import org.jetbrains.exposed.sql.transactions.transaction

object Cities : Table("cities") {
  val id = integer("id").autoIncrement()
  val name = varchar("name", 100)

  override val primaryKey = PrimaryKey(id)
}

object DatabaseFactory {

  fun init() {
    val url = System.getenv("DB_URL")
      ?: "jdbc:postgresql://localhost:5432/projectone"
    val user = System.getenv("DB_USER") ?: "postgres"
    val password = System.getenv("DB_PASSWORD") ?: error("Variável DB_PASSWORD não definida")

    Database.connect(url = url, driver = "org.postgresql.Driver", user = user, password = password)
    println("Conexão com banco de dados estabelecida com sucesso.")

    transaction {
      SchemaUtils.create(Cities)
      println("Tabela 'cities' verificada/criada com sucesso")
    }
  }
}