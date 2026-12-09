package com.xiran.platform.search;

import com.xiran.platform.article.dto.ArticleResponse;
import com.xiran.platform.article.service.ArticleService;
import com.xiran.platform.search.controller.SearchController;
import com.xiran.platform.search.service.SiteSearchService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabase;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasSize;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SiteSearchTest {

    private EmbeddedDatabase database;
    private MockMvc mvc;
    private ArticleService articles;

    @BeforeEach
    void setUp() {
        database = new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2).generateUniqueName(true).build();
        JdbcTemplate jdbc = new JdbcTemplate(database);
        String columns = "slug VARCHAR(128), summary VARCHAR(500), status INT, deleted INT, updated_at TIMESTAMP";
        jdbc.execute("CREATE TABLE article (title VARCHAR(255), " + columns + ")");
        jdbc.execute("CREATE TABLE error_solution (title VARCHAR(255), category VARCHAR(64), original_text TEXT, " + columns + ")");
        jdbc.execute("CREATE TABLE tool (name VARCHAR(128), " + columns + ")");
        jdbc.execute("CREATE TABLE project (name VARCHAR(128), tech_stack VARCHAR(500), " + columns + ")");

        jdbc.update("INSERT INTO article VALUES ('Nginx', 'deploy', NULL, 1, 0, CURRENT_TIMESTAMP)");
        jdbc.update("INSERT INTO article VALUES ('Nginx draft', 'draft', NULL, 2, 0, CURRENT_TIMESTAMP)");
        jdbc.update("INSERT INTO error_solution VALUES ('Proxy error', 'nginx', 'nginx upstream', 'proxy', NULL, 1, 0, CURRENT_TIMESTAMP)");
        jdbc.update("INSERT INTO tool VALUES ('Nginx check', 'config', '100% correct', 1, 0, CURRENT_TIMESTAMP)");
        jdbc.update("INSERT INTO tool VALUES ('Nginx removed', 'removed', '1000 items', 1, 1, CURRENT_TIMESTAMP)");
        jdbc.update("INSERT INTO tool VALUES ('Other tool', 'other', '1000 items', 1, 0, CURRENT_TIMESTAMP)");
        jdbc.update("INSERT INTO project VALUES ('Deployment demo', 'Docker, Nginx', 'demo', NULL, 1, 0, CURRENT_TIMESTAMP)");

        articles = mock(ArticleService.class);
        SiteSearchService search = new SiteSearchService(new NamedParameterJdbcTemplate(jdbc));
        mvc = MockMvcBuilders.standaloneSetup(new SearchController(articles, search)).build();
    }

    @AfterEach
    void tearDown() {
        database.shutdown();
    }

    @Test
    void findsPublishedContentAcrossAllFourTypes() throws Exception {
        mvc.perform(get("/api/v1/search").param("q", "  NGINX  ").param("type", "all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].type", containsInAnyOrder("article", "error", "tool", "project")))
                .andExpect(jsonPath("$.data[*].href", containsInAnyOrder(
                        "/articles/deploy", "/errors/nginx/proxy", "/tools/config", "/projects/demo")));
    }

    @Test
    void filtersByTypeTreatsWildcardsLiterallyAndPreservesArticleSearch() throws Exception {
        mvc.perform(get("/api/v1/search").param("q", "100%").param("type", "tool"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].slug").value("config"));
        mvc.perform(get("/api/v1/search").param("q", "Nginx").param("type", "project"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].slug").value("demo"));
        mvc.perform(get("/api/v1/search").param("q", " ").param("type", "all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));

        ArticleResponse article = new ArticleResponse();
        article.setSlug("legacy-article");
        article.setAuthor("Xiran");
        when(articles.searchByKeyword("Nginx")).thenReturn(List.of(article));
        mvc.perform(get("/api/v1/search").param("q", "Nginx"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].slug").value("legacy-article"))
                .andExpect(jsonPath("$.data[0].author").value("Xiran"));
    }
}
