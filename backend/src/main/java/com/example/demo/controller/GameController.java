
package com.example.demo.controller;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/games")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://block-blitz-kiran.vercel.app"
})
public class GameController {

    private final Map<String, Map<String, Object>> games =
            new ConcurrentHashMap<>();

    @GetMapping("/test")
    public String test() {
        return "BLOCK BLITZ Backend is working!";
    }

    @PostMapping("/start")
    public Map<String, Object> startGame() {

        String gameId = UUID.randomUUID().toString();

        Map<String, Object> game = new HashMap<>();
        game.put("_id", gameId);
        game.put("score", 0);
        game.put("status", "active");
        game.put("startedAt", new Date());
        game.put("completedAt", null);

        games.put(gameId, game);

        return Map.of(
            "success", true,
            "message", "Game started successfully",
            "game", game
        );
    }

    @PostMapping("/complete")
    public Map<String, Object> completeGame(
            @RequestBody Map<String, Object> request) {

        String gameId = (String) request.get("gameId");
        Object scoreValue = request.get("score");

        if (gameId == null || !(scoreValue instanceof Number)) {
            throw new IllegalArgumentException(
                "Valid gameId and score are required"
            );
        }

        Map<String, Object> game = games.get(gameId);

        if (game == null) {
            throw new NoSuchElementException("Game not found");
        }

        int score = ((Number) scoreValue).intValue();

        if (score < 0) {
            throw new IllegalArgumentException("Invalid score");
        }

        game.put("score", score);
        game.put("status", "completed");
        game.put("completedAt", new Date());

        return Map.of(
            "success", true,
            "message", "Game completed successfully",
            "game", game
        );
    }

    @GetMapping("/history")
    public Map<String, Object> getHistory() {

        List<Map<String, Object>> completedGames =
                new ArrayList<>();

        for (Map<String, Object> game : games.values()) {
            if ("completed".equals(game.get("status"))) {
                completedGames.add(game);
            }
        }

        return Map.of(
            "success", true,
            "games", completedGames
        );
    }
}
