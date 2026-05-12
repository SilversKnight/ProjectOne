package org.example

import org.jetbrains.exposed.sql.SqlExpressionBuilder.eq
import org.jetbrains.exposed.sql.deleteWhere
import org.jetbrains.exposed.sql.insert
import org.jetbrains.exposed.sql.selectAll
import org.jetbrains.exposed.sql.transactions.transaction

@kotlinx.serialization.Serializable
data class City(val id: Int, val name: String)

object CityRepository {

  fun findAll(): List<City> = transaction {
    Cities.selectAll().map {
      City(id = it[Cities.id], name = it[Cities.name])
    }
  }

  fun save(name: String): City = transaction {
    val id = Cities.insert {
      it[Cities.name] = name
    } get Cities.id
  
    City(id = id, name = name)
  }

  fun delete(id: Int): Boolean = transaction {
      Cities.deleteWhere { Cities.id eq id } > 0
  }
}