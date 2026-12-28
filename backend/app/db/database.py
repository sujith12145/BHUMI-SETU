"""Historical UI simulator. It never opens a database or reads real credentials."""


class MockDatabaseEngine:
    def get_status(self):
        return {"status": "SIMULATED"}


db_engine = MockDatabaseEngine()
