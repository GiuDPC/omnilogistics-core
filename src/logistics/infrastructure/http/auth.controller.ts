import {
    Controller,
    Post,
    Get,
    Body,
    UnauthorizedException,
    ConflictException,
    Inject,
    UseGuards,
    Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PrismaService } from '../../../shared/infrastructure/persistence/prisma.service';
import type { IEncryptionService } from '../../../shared/domain/ports/encryption.service';
import type { ITokenService } from '../../../shared/domain/ports/token.service';

class LoginBody {
    email: string;
    password: string;
}

class RegisterBody {
    email: string;
    password: string;
    fullName: string;
    role?: 'PASSENGER' | 'DRIVER';
}

class RegisterDriverBody extends RegisterBody {
    phone?: string;
    nationalId?: string;
    vehicleBrand?: string;
    vehicleModel?: string;
    vehicleYear?: number;
    vehiclePlate?: string;
    vehicleColor?: string;
}

@Controller('auth')
export class AuthController {
    constructor(
        private prisma: PrismaService,
        @Inject('IEncryptionService') private encryption: IEncryptionService,
        @Inject('ITokenService') private tokenService: ITokenService,
    ) { }

    @Post('login')
    async login(@Body() body: LoginBody) {
        const user = await this.prisma.user.findUnique({
            where: { email: body.email },
        });
        if (!user) throw new UnauthorizedException('Usuario no encontrado');

        const isValid = await this.encryption.compare(body.password, user.password);
        if (!isValid) throw new UnauthorizedException('Contraseña incorrecta');

        const token = this.tokenService.sign({
            sub: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            access_token: token,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                status: 'ACTIVE',
                createdAt: user.createdAt.toISOString(),
                updatedAt: user.updatedAt.toISOString(),
            },
        };
    }

    @Post('register')
    async register(@Body() body: RegisterBody) {
        const existing = await this.prisma.user.findUnique({
            where: { email: body.email },
        });
        if (existing) throw new ConflictException('Email ya registrado');

        const hashedPassword = await this.encryption.hash(body.password);
        const user = await this.prisma.user.create({
            data: {
                email: body.email,
                password: hashedPassword,
                fullName: body.fullName,
                role: body.role || 'PASSENGER',
            },
        });

        const token = this.tokenService.sign({
            sub: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            access_token: token,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                status: 'ACTIVE',
                createdAt: user.createdAt.toISOString(),
                updatedAt: user.updatedAt.toISOString(),
            },
        };
    }

    @Post('register/driver')
    async registerDriver(@Body() body: RegisterDriverBody) {
        const existing = await this.prisma.user.findUnique({
            where: { email: body.email },
        });
        if (existing) throw new ConflictException('Email ya registrado');

        const hashedPassword = await this.encryption.hash(body.password);
        const user = await this.prisma.user.create({
            data: {
                email: body.email,
                password: hashedPassword,
                fullName: body.fullName,
                role: 'DRIVER',
            },
        });

        const token = this.tokenService.sign({
            sub: user.id,
            email: user.email,
            role: user.role,
        });

        return {
            access_token: token,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                status: 'PENDING_VERIFICATION',
                createdAt: user.createdAt.toISOString(),
                updatedAt: user.updatedAt.toISOString(),
            },
        };
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('profile')
    async getProfile(@Req() req: any) {
        const user = await this.prisma.user.findUnique({
            where: { id: req.user.userId || req.user.sub },
        });
        if (!user) throw new UnauthorizedException('Usuario no encontrado');

        return {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            status: 'ACTIVE',
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
        };
    }
}
