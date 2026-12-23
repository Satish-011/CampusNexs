export const rateLimiterScript = `

local key = KEYS[1]

local limit = tonumber(ARGV[1])
local windowSize = tonumber(ARGV[2])

local time = redis.call("TIME")

local currentTime = tonumber(time[1]) * 1000
                  + math.floor(tonumber(time[2]) / 1000)

local cutoffTime = currentTime - windowSize

redis.call("ZREMRANGEBYSCORE", key, "-inf", cutoffTime)

local count = redis.call("ZCARD", key)

if count >= limit then

    return 0

end

local sameTimeCount = redis.call(
    "ZCOUNT", key, currentTime, currentTime
)

local requestId = currentTime .. "-" .. sameTimeCount

redis.call("ZADD", key, currentTime, requestId)

redis.call("PEXPIRE", key, windowSize)

return 1

`;
