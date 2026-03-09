const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const app = express()
app.use(express.json())

let db = null
const dbPath = path.join(__dirname, 'cricketMatchDetails.db')

const intializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Runnig at http://localhost:3000')
    })
  } catch (e) {
    console.log(`DB Error ${e.message}`)
    process.exit(1)
  }
}
intializeDBAndServer()

//api1
app.get('/players/', async (req, res) => {
  const getPlayerDetailsquery = `
    select
      player_id AS playerId,
      player_name AS playerName
    from 
      player_details
  ;`
  const playerList = await db.all(getPlayerDetailsquery)
  res.send(playerList)
})

//api2
app.get('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const getPlayerDetailsquery = `
    select
      player_id AS playerId,
      player_name AS playerName
    from 
      player_details
    where 
      player_id = '${playerId}'
  ;`
  const playerList = await db.get(getPlayerDetailsquery)
  res.send(playerList)
})

//api3
app.put('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const {playerName} = req.body
  const putPlayerDetailsquery = `
    update
      player_details
    set
      player_name = '${playerName}'
    where 
      player_id = '${playerId}'
  ;`
  await db.run(putPlayerDetailsquery)
  res.send('Player Details Updated')
})

//api4
app.get('/matches/:matchId/', async (req, res) => {
  const {matchId} = req.params
  const getMatchDetailsquery = `
    select
      match_id AS matchId,
      match,
      year
    from 
      match_details
    where 
      match_id = '${matchId}'
  ;`
  const match = await db.get(getMatchDetailsquery)
  res.send(match)
})

//api5
app.get('/players/:playerId/matches', async (req, res) => {
  const {playerId} = req.params
  const getPlayerMatchquery = `
    select
      match_details.match_id AS matchId,
      match_details.match,
      match_details.year
    from 
      match_details inner join player_match_score 
      on match_details.match_id = player_match_score.match_id
    where 
      player_match_score.player_id = '${playerId}'
  ;`
  const playerMatchInfo = await db.all(getPlayerMatchquery)
  res.send(playerMatchInfo)
})

//api6
app.get('/matches/:matchId/players', async (req, res) => {
  const {matchId} = req.params
  const getPlayerMatchquery = `
    select
      player_details.player_id AS playerId,
      player_details.player_name AS playerName
    from 
      player_details inner join player_match_score 
      on player_details.player_id = player_match_score.player_id
    where 
      player_match_score.match_id = '${matchId}'
  ;`
  const playerMatchInfo = await db.all(getPlayerMatchquery)
  res.send(playerMatchInfo)
})

//api7
app.get('/players/:playerId/playerScores', async (req, res) => {
  const {playerId} = req.params
  const getPlayeScoresquery = `
    select
      player_details.player_id AS playerId,
      player_details.player_name AS playerName,
      SUM(player_match_score.score) AS totalScore,
      SUM(player_match_score.fours) AS totalFours,
      SUM(player_match_score.sixes) AS totalSixes

    from 
      player_details inner join player_match_score 
      on player_details.player_id = player_match_score.player_id
    where 
      player_match_score.player_id = '${playerId}'
  ;`
  const player = await db.get(getPlayeScoresquery)
  res.send(player)
})
module.exports = app
