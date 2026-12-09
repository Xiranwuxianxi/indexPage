package com.xiran.platform.search.service;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SiteSearchService {

    private final NamedParameterJdbcTemplate jdbc;

    public List<SearchResult> search(String keyword, String type) {
        if (!StringUtils.hasText(keyword)) {
            return List.of();
        }

        String pattern = "%" + keyword.trim().toLowerCase(Locale.ROOT)
                .replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";

        return jdbc.query("""
                SELECT result_type, slug, title, summary, href
                FROM (
                    SELECT 'article' AS result_type, slug, title, summary, NULL AS keywords,
                           CONCAT('/articles/', slug) AS href, updated_at
                    FROM article WHERE status = 1 AND deleted = 0
                    UNION ALL
                    SELECT 'error', slug, title, summary, original_text,
                           CONCAT('/errors/', COALESCE(NULLIF(category, ''), 'general'), '/', slug), updated_at
                    FROM error_solution WHERE status = 1 AND deleted = 0
                    UNION ALL
                    SELECT 'tool', slug, name, summary, NULL, CONCAT('/tools/', slug), updated_at
                    FROM tool WHERE status = 1 AND deleted = 0
                    UNION ALL
                    SELECT 'project', slug, name, summary, tech_stack, CONCAT('/projects/', slug), updated_at
                    FROM project WHERE status = 1 AND deleted = 0
                ) AS published
                WHERE (:type = 'all' OR result_type = :type)
                  AND (LOWER(title) LIKE :pattern ESCAPE '!'
                       OR LOWER(slug) LIKE :pattern ESCAPE '!'
                       OR LOWER(summary) LIKE :pattern ESCAPE '!'
                       OR LOWER(keywords) LIKE :pattern ESCAPE '!')
                ORDER BY updated_at DESC, result_type, slug
                LIMIT 50
                """, Map.of("type", type, "pattern", pattern), (row, index) -> new SearchResult(
                row.getString("result_type"), row.getString("slug"), row.getString("title"),
                row.getString("summary"), row.getString("href")));
    }

    public record SearchResult(String type, String slug, String title, String summary, String href) {}
}
